import { Hono } from 'hono'
import { getCookie, setCookie } from 'hono/cookie'
import { Layout, couleurs } from './layout'
import { Accueil, PageAgenda, PageCantine, PageClasse, dateCourte } from './pages'
import type { Article, Classe, Env, Evenement } from './types'
import { recevoirWebhook, verifierWebhook } from './whatsapp'

const app = new Hono<{ Bindings: Env }>()

const alerteActive = async (env: Env) =>
  (await env.DB.prepare('SELECT texte FROM alertes WHERE active = 1 ORDER BY id DESC LIMIT 1').first<{ texte: string }>())?.texte ?? null

const toutesClasses = async (env: Env) =>
  (await env.DB.prepare('SELECT * FROM classes ORDER BY ordre').all<Classe>()).results

// Photo de couverture d'une carte : seulement une version publique (floutée) ou rien.
const ARTICLES_SQL = `
  SELECT a.*, c.nom AS classe_nom,
    (SELECT p.cle_publique FROM photos p WHERE p.article_id = a.id AND p.cle_publique IS NOT NULL ORDER BY p.ordre LIMIT 1) AS photo,
    (SELECT COUNT(*) FROM photos p WHERE p.article_id = a.id) AS nb_photos
  FROM articles a LEFT JOIN classes c ON c.slug = a.classe_slug
  WHERE a.statut = 'publie'`

const familleAutorisee = (c: any, slug: string | null) =>
  !!slug && (getCookie(c, 'familles') ?? '').split(',').includes(slug)

app.get('/', async (c) => {
  const [classes, articles] = await Promise.all([
    toutesClasses(c.env),
    c.env.DB.prepare(`${ARTICLES_SQL} ORDER BY a.cree_le DESC LIMIT 8`).all<Article>(),
  ])
  return c.html(<Layout titre="Accueil" actif="ecole" alerte={await alerteActive(c.env)}><Accueil classes={classes} articles={articles.results} /></Layout>)
})

app.get('/classes/:slug', async (c) => {
  const slug = c.req.param('slug')
  const classes = await toutesClasses(c.env)
  const classe = classes.find((x) => x.slug === slug)
  if (!classe) return c.notFound()
  const [articles, evenements] = await Promise.all([
    c.env.DB.prepare(`${ARTICLES_SQL} AND a.classe_slug = ? ORDER BY a.cree_le DESC LIMIT 20`).bind(slug).all<Article>(),
    c.env.DB.prepare("SELECT * FROM evenements WHERE (classe_slug = ? OR type IN ('ecole','vacances')) AND date_debut >= date('now') ORDER BY date_debut LIMIT 5").bind(slug).all<Evenement>(),
  ])
  return c.html(<Layout titre={classe.nom} actif="classes" alerte={await alerteActive(c.env)}>
    <PageClasse classe={classe} classes={classes} articles={articles.results} evenements={evenements.results} />
  </Layout>)
})

app.get('/cantine', async (c) =>
  c.html(<Layout titre="Cantine" actif="cantine" alerte={await alerteActive(c.env)}><PageCantine code={c.env.CLICETMIAM_CODE} /></Layout>))

app.get('/agenda', async (c) => {
  const ev = await c.env.DB.prepare("SELECT * FROM evenements WHERE COALESCE(date_fin, date_debut) >= date('now') ORDER BY date_debut LIMIT 50").all<Evenement>()
  return c.html(<Layout titre="Agenda" actif="agenda" alerte={await alerteActive(c.env)}><PageAgenda evenements={ev.results} /></Layout>)
})

// Abonnement agenda pour le téléphone (format iCalendar)
app.get('/agenda.ics', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM evenements ORDER BY date_debut').all<Evenement>()
  const jour = (d: string) => d.replaceAll('-', '')
  const lendemain = (d: string) => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10)
  const lignes = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ecole Saint-Joseph Mache//FR', 'X-WR-CALNAME:École Saint-Joseph']
  for (const e of results) {
    lignes.push('BEGIN:VEVENT', `UID:evt-${e.id}@mache-stjoseph.fr`, `DTSTART;VALUE=DATE:${jour(e.date_debut)}`,
      `DTEND;VALUE=DATE:${jour(lendemain(e.date_fin ?? e.date_debut))}`, `SUMMARY:${e.titre.replace(/[,;]/g, ' ')}`, 'END:VEVENT')
  }
  lignes.push('END:VCALENDAR')
  return c.body(lignes.join('\r\n'), 200, { 'Content-Type': 'text/calendar; charset=utf-8' })
})

app.get('/articles/:id', async (c) => {
  const a = await c.env.DB.prepare(`${ARTICLES_SQL} AND a.id = ?`).bind(Number(c.req.param('id'))).first<Article>()
  if (!a) return c.notFound()
  const photos = (await c.env.DB.prepare('SELECT cle_originale, cle_publique FROM photos WHERE article_id = ? ORDER BY ordre').bind(a.id).all<{ cle_originale: string; cle_publique: string | null }>()).results
  const famille = familleAutorisee(c, a.classe_slug)
  const visibles = photos.map((p) => (famille ? p.cle_originale : a.visibilite === 'public' ? p.cle_publique : null)).filter(Boolean) as string[]
  return c.html(<Layout titre={a.titre} actif="classes">
    <article class="wrap" style="max-width:860px">
      <div style="font-size:14px;font-weight:700;color:#A65C50">{dateCourte(a.cree_le)}{a.classe_nom ? ` · ${a.classe_nom}` : ''}</div>
      <h1 style="font-size:clamp(34px,5vw,54px);margin:8px 0 16px">{a.titre}</h1>
      <p style={`white-space:pre-line;color:${couleurs.doux};font-size:19px`}>{a.texte}</p>
      <div class="grille" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))">
        {visibles.map((k) => <img src={`/photos/${k}`} alt="" loading="lazy" style="width:100%;border-radius:16px" />)}
      </div>
      {!famille && photos.length > visibles.length && a.classe_slug ? (
        <form method="post" action={`/familles/${a.classe_slug}?retour=/articles/${a.id}`} style="margin-top:24px;background:#fff;border:1px solid #CFE3D4;border-radius:16px;padding:18px;display:flex;flex-wrap:wrap;gap:10px;align-items:center">
          <label for="code" style="font-weight:700">Album réservé aux familles : code de la classe</label>
          <input id="code" name="code" required style="font-size:16px;padding:10px 12px;border-radius:10px;border:1px solid #D8D0C4" />
          <button style={`font-size:16px;padding:10px 18px;border-radius:10px;border:0;background:${couleurs.encre};color:#fff;font-weight:700`}>Voir les photos</button>
        </form>
      ) : null}
    </article>
  </Layout>)
})

// Saisie du code famille : mémorisé un an dans le navigateur
app.post('/familles/:slug', async (c) => {
  const slug = c.req.param('slug')
  const code = String((await c.req.parseBody()).code ?? '').trim()
  const ok = await c.env.DB.prepare('SELECT 1 FROM classes WHERE slug = ? AND code_familles = ?').bind(slug, code).first()
  if (ok) {
    const deja = (getCookie(c, 'familles') ?? '').split(',').filter(Boolean)
    setCookie(c, 'familles', [...new Set([...deja, slug])].join(','), { httpOnly: true, secure: true, sameSite: 'Lax', maxAge: 31536000, path: '/' })
  }
  const retour = c.req.query('retour') ?? '/'
  return c.redirect(retour.startsWith('/') ? retour : '/')
})

// Photos : une version publique pour tous, une originale seulement pour les familles de la classe
app.get('/photos/*', async (c) => {
  const cle = c.req.path.slice('/photos/'.length)
  const p = await c.env.DB.prepare(
    'SELECT p.cle_originale, p.cle_publique, a.classe_slug FROM photos p JOIN articles a ON a.id = p.article_id WHERE (p.cle_publique = ? OR p.cle_originale = ?) AND a.statut = ?',
  ).bind(cle, cle, 'publie').first<{ cle_originale: string; cle_publique: string | null; classe_slug: string | null }>()
  if (!p) return c.notFound()
  if (cle === p.cle_originale && !familleAutorisee(c, p.classe_slug)) return c.text('Réservé aux familles', 403)
  const obj = await c.env.PHOTOS.get(cle)
  if (!obj) return c.notFound()
  return c.body(obj.body, 200, {
    'Content-Type': obj.httpMetadata?.contentType ?? 'image/jpeg',
    'Cache-Control': cle === p.cle_publique ? 'public, max-age=86400' : 'private, max-age=3600',
  })
})

app.get('/infos', async (c) => c.html(<Layout titre="Infos pratiques" actif="infos">
  <section class="wrap" style="max-width:860px">
    <h1 style="font-size:clamp(40px,5vw,60px)">Infos pratiques</h1>
    <h2 id="inscriptions" style="font-size:30px;margin-top:30px">Inscriptions</h2>
    <p>Pour inscrire votre enfant, contactez la cheffe d'établissement au 02 51 54 23 05.</p>
    <h2 id="contact" style="font-size:30px;margin-top:30px">Contact</h2>
    <p>7 rue du Lac, 85190 Maché<br />02 51 54 23 05<br />ec.mache.stjoseph@ddec85.org</p>
  </section>
</Layout>))

// Webhook WhatsApp (API Cloud de Meta)
app.get('/webhook/whatsapp', (c) => verifierWebhook(c.env, new URL(c.req.url)))
app.post('/webhook/whatsapp', (c) => recevoirWebhook(c.env, c.req.raw, c.executionCtx))

export default app
