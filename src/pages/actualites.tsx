import { getCookie, setCookie } from 'hono/cookie'
import { ARTICLES_SQL, anneeScolaire, articles, debutAnneeScolaire, toutesClasses } from '../donnees'
import { illustrationExemple } from '../illustrations'
import { EnTete, LivreAnime, SousNav, couleurs, encreDe, liensVie } from '../layout'
import { formulaire, page } from '../rendu'
import type { App, Article, Ctx } from '../types'
import { CarteArticle, FormAbonnement, PartageWhatsApp, Section, couleurArticle, dateLongue } from '../ui'

const familleAutorisee = (c: Ctx, slug: string | null) => !!slug && (getCookie(c, 'familles') ?? '').split(',').includes(slug)

export function routesActualites(app: App) {
  app.get('/actualites', async (c) => {
    const filtre = c.req.query('classe') ?? null
    const classes = await toutesClasses(c.env)
    const liste = await articles(c.env, { classe: filtre, depuis: debutAnneeScolaire(), limite: 100 })
    const puces = [{ slug: null, nom: 'Toutes', couleur: couleurs.sauge }, ...classes, { slug: 'ecole', nom: "Toute l'école", couleur: couleurs.rose }]
    return page(c, { titre: 'Actualités', actif: 'vie' }, <>
      <EnTete titre="Les actualités" fond="#EEF6F0" intro={`Toutes les nouvelles de l'année ${anneeScolaire(new Date().toISOString())}, classe par classe.`}
        avant={<SousNav liens={liensVie} actif="/actualites" couleur={couleurs.sauge} />} />
      <Section>
        <nav style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:26px" aria-label="Filtrer par classe">
          {puces.map((p) => (
            <a class="puce" href={p.slug ? `/actualites?classe=${p.slug}` : '/actualites'} aria-current={p.slug === filtre ? 'page' : undefined}
              style={p.slug === filtre ? `background:${p.couleur};border-color:transparent` : ''}>{p.nom}</a>
          ))}
        </nav>
        {liste.length
          ? <div class="grille">{liste.map((a) => <CarteArticle a={a} couleur={couleurArticle(a, classes)} />)}</div>
          : <p class="doux">Aucune actualité pour le moment.</p>}
        <p style="margin:30px 0 0"><a href="/archives" style="font-weight:700">Les années précédentes : archives →</a></p>
      </Section>
    </>)
  })

  app.get('/archives', async (c) => {
    const classes = await toutesClasses(c.env)
    const liste = await articles(c.env, { avant: debutAnneeScolaire(), limite: 300 })
    const parAnnee = new Map<string, Article[]>()
    for (const a of liste) parAnnee.set(anneeScolaire(a.cree_le), [...(parAnnee.get(anneeScolaire(a.cree_le)) ?? []), a])
    return page(c, { titre: 'Archives', actif: 'vie' }, <>
      <EnTete titre="Les archives" fond="#F1EDF9" intro="Les articles des années scolaires passées, rangés par année."
        avant={<SousNav liens={liensVie} actif="/archives" couleur={couleurs.lavande} />}
        illustration={<LivreAnime style="position:relative;transform:scale(.6);transform-origin:right bottom;margin:-60px -40px 0 0" />} />
      {[...parAnnee.entries()].map(([annee, as]) => (
        <Section titre={`Année ${annee}`} sousTitre={`${as.length} article${as.length > 1 ? 's' : ''}`}>
          <div class="grille">{as.map((a) => <CarteArticle a={a} couleur={couleurArticle(a, classes)} />)}</div>
        </Section>
      ))}
      {!liste.length ? <Section><p class="doux">Pas encore d'archives : elles se rempliront à la fin de l'année scolaire.</p></Section> : null}
    </>)
  })

  app.get('/articles/:id', async (c) => {
    const a = await c.env.DB.prepare(`${ARTICLES_SQL} AND a.id = ?`).bind(Number(c.req.param('id'))).first<Article>()
    if (!a) return c.notFound()
    const classes = await toutesClasses(c.env)
    const photos = (await c.env.DB.prepare('SELECT cle_originale, cle_publique FROM photos WHERE article_id = ? ORDER BY ordre').bind(a.id).all<{ cle_originale: string; cle_publique: string | null }>()).results
    const famille = familleAutorisee(c, a.classe_slug)
    const visibles = photos.map((p) => (famille ? p.cle_originale : a.visibilite === 'public' ? p.cle_publique : null)).filter(Boolean) as string[]
    const couleur = couleurArticle(a, classes)
    const url = new URL(c.req.url)
    const erreurCode = c.req.query('code') === 'faux'
    return page(c, { titre: a.titre, actif: 'vie', description: a.texte.slice(0, 150) }, <>
      <section style={`padding:20px 0 30px;background:linear-gradient(${couleur}66,${couleurs.creme})`}>
        <div class="wrap" style="max-width:900px">
          <div style="font-size:14px;font-weight:700;color:#6B7090"><a href="/actualites" style="color:#6B7090">Actualités</a>{a.classe_slug ? <> › <a href={`/classes/${a.classe_slug}`} style="color:#6B7090">{a.classe_nom}</a></> : null}</div>
          <div class="etiquette" style={`margin-top:18px;color:${encreDe[couleur] ?? '#A65C50'}`}>{dateLongue(a.cree_le)} · {a.classe_nom ?? "Toute l'école"}{a.auteur_nom ? ` · ${a.auteur_nom}` : ''}</div>
          <h1 style="font-size:clamp(34px,5vw,54px);margin:8px 0 0">{a.titre}</h1>
        </div>
      </section>
      <article class="wrap" style="max-width:900px">
        <p class="doux" style="white-space:pre-line;font-size:19px">{a.texte}</p>
        {visibles.length ? (
          <div class="grille" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));margin-top:20px">
            {visibles.map((k) => <a href={`/photos/${k}`} target="_blank"><img src={`/photos/${k}`} alt="" loading="lazy" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:16px;display:block" /></a>)}
          </div>
        ) : null}
        {famille && photos.length ? <p class="ok" style="margin-top:18px">Vous voyez les photos nettes réservées aux familles des {a.classe_nom}.</p> : null}
        {!famille && photos.length > visibles.length ? (
          a.classe_slug ? (
            <form method="post" action={`/familles/${a.classe_slug}?retour=/articles/${a.id}`} class="boite" style="margin-top:24px;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;border-color:#CFE3D4">
              <div style="flex:1 1 260px">
                <div style="font-weight:700;font-size:18px">Album réservé aux familles ({photos.length} photo{photos.length > 1 ? 's' : ''})</div>
                <label for="code" style="font-weight:600;margin-top:6px">Code de la classe (donné par l'enseignant(e))</label>
                <input id="code" name="code" required autocomplete="off" />
                {erreurCode ? <div style="color:#A65C50;font-weight:700;margin-top:6px">Ce code ne correspond pas. Vérifiez auprès de l'enseignant(e).</div> : null}
              </div>
              <button class="btn" type="submit">Voir les photos</button>
            </form>
          ) : <p class="note" style="margin-top:20px">Les photos de cet article sont réservées aux familles.</p>
        ) : null}
        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:30px">
          <PartageWhatsApp titre={a.titre} url={`${url.origin}/articles/${a.id}`} />
          <a class="btn clair" href={a.classe_slug ? `/classes/${a.classe_slug}` : '/actualites'}>{a.classe_slug ? `La classe des ${a.classe_nom}` : 'Toutes les actualités'}</a>
        </div>
        <div style="max-width:460px;margin-top:40px"><FormAbonnement classes={classes} classe={a.classe_slug} retour={`/articles/${a.id}`} /></div>
      </article>
    </>)
  })

  // Saisie du code famille : mémorisé un an dans le navigateur
  app.post('/familles/:slug', async (c) => {
    const slug = c.req.param('slug')
    const { lire } = await formulaire(c)
    const code = lire('code', 60).toUpperCase()
    const ok = await c.env.DB.prepare('SELECT 1 FROM classes WHERE slug = ? AND code_familles IS NOT NULL AND UPPER(code_familles) = ?').bind(slug, code).first()
    const retourDemande = c.req.query('retour') ?? '/'
    const retour = retourDemande.startsWith('/') && !retourDemande.startsWith('//') ? retourDemande : '/'
    if (!ok) return c.redirect(`${retour}?code=faux#code`)
    const deja = (getCookie(c, 'familles') ?? '').split(',').filter(Boolean)
    const securise = new URL(c.req.url).protocol === 'https:'
    setCookie(c, 'familles', [...new Set([...deja, slug])].join(','), { httpOnly: true, secure: securise, sameSite: 'Lax', maxAge: 31536000, path: '/' })
    return c.redirect(retour)
  })

  // Photos : une version publique pour tous, une originale seulement pour les familles de la classe
  app.get('/photos/*', async (c) => {
    const cle = decodeURIComponent(c.req.path.slice('/photos/'.length))
    const p = await c.env.DB.prepare(
      'SELECT p.cle_originale, p.cle_publique, a.classe_slug, a.visibilite FROM photos p JOIN articles a ON a.id = p.article_id WHERE (p.cle_publique = ? OR p.cle_originale = ?) AND a.statut = ?',
    ).bind(cle, cle, 'publie').first<{ cle_originale: string; cle_publique: string | null; classe_slug: string | null; visibilite: string }>()
    if (!p) return c.notFound()
    const publique = cle === p.cle_publique && p.visibilite === 'public'
    if (!publique && !familleAutorisee(c, p.classe_slug)) return c.text('Réservé aux familles', 403)
    const cache = publique ? 'public, max-age=86400' : 'private, max-age=3600'
    const exemple = illustrationExemple(cle)
    if (exemple) return c.body(exemple, 200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': cache })
    const obj = await c.env.PHOTOS.get(cle)
    if (!obj) return c.notFound()
    return c.body(obj.body, 200, { 'Content-Type': obj.httpMetadata?.contentType ?? 'image/jpeg', 'Cache-Control': cache })
  })

  // « Recevoir les nouvelles de ma classe »
  app.post('/abonnement', async (c) => {
    const { lire, robot } = await formulaire(c)
    const classe = lire('classe', 20) || null
    const canal = lire('canal', 10) === 'email' ? 'email' : 'whatsapp'
    const contact = lire('contact', 120)
    const retour = lire('retour', 200).startsWith('/') ? lire('retour', 200) : '/'
    const valide = canal === 'email' ? /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact) : contact.replace(/\D/g, '').length >= 9
    if (!robot && valide) {
      await c.env.DB.prepare('INSERT INTO abonnements (classe_slug, canal, contact) VALUES (?, ?, ?)').bind(classe, canal, contact).run()
    }
    const classes = await toutesClasses(c.env)
    const nom = classes.find((x) => x.slug === classe)?.nom ?? "toute l'école"
    return page(c, { titre: 'Abonnement' }, (
      <Section>
        <div style="max-width:640px">
          {valide
            ? <p class="ok">C'est noté ! Vous recevrez un message à chaque nouvelle de {classe ? `la classe des ${nom}` : nom} (envoi simulé pour l'instant).</p>
            : <p class="erreur">Le numéro ou l'adresse e-mail ne semble pas valide. Merci de réessayer.</p>}
          <p style="margin-top:20px"><a class="btn" href={retour}>Retour</a></p>
        </div>
      </Section>
    ))
  })
}
