import { raw } from 'hono/html'
import type { Child } from 'hono/jsx'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { reglage, toutesClasses } from './donnees'
import { MOTIFS, illustrationExemple } from './illustrations'
import { Crayonne, Layout, couleurs } from './layout'
import { notifierAbonnes } from './notifications'
import { formulaire } from './rendu'
import type { App, Article, Classe, Ctx, Evenement, Membre } from './types'
import { dateCourte, nomType } from './ui'
import { canalSimulateur, traiterMessage } from './whatsapp'

// ---------- Authentification (mot de passe dans le secret ADMIN_MOT_DE_PASSE) ----------

async function jeton(mdp: string) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${mdp}:ecole-saint-joseph-admin`))
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const sections = [
  ['/admin', 'Tableau de bord'], ['/admin/articles', 'Articles'], ['/admin/agenda', 'Agenda'], ['/admin/alertes', 'Alertes'],
  ['/admin/membres', 'Membres'], ['/admin/classes', 'Classes et codes'], ['/admin/absences', 'Absences'], ['/admin/preinscriptions', 'Pré-inscriptions'],
  ['/admin/messages', 'Messages'], ['/admin/benevoles', 'Bénévoles'], ['/admin/abonnements', 'Abonnements'], ['/admin/textes', 'Textes du site'],
  ['/admin/faq', 'FAQ'], ['/admin/simulateur', 'Simulateur WhatsApp'],
] as const

function vue(c: Ctx, titre: string, actif: string, contenu: Child) {
  return c.html(
    <Layout titre={`Administration · ${titre}`}>
      <div class="wrap" style="padding-bottom:20px">
        <div style={`background:${couleurs.encre};color:#fff;border-radius:22px;padding:16px 20px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between`}>
          <strong style="font-family:Fraunces,serif;font-size:22px">Administration</strong>
          <form method="post" action="/admin/deconnexion" style="margin:0"><button class="btn petit clair" type="submit">Se déconnecter</button></form>
        </div>
        <nav class="sousnav" style="margin:14px 0 24px" aria-label="Administration">
          {sections.map(([h, l]) => <a href={h} aria-current={h === actif ? 'page' : undefined} style={h === actif ? `background:${couleurs.bleu}` : ''}>{l}</a>)}
        </nav>
        <h1 style="font-size:clamp(32px,4vw,46px);margin-bottom:20px">{titre}</h1>
        {contenu}
      </div>
    </Layout>,
  )
}

// Petit formulaire d'action (un bouton)
const Action = ({ action, label, champs = {}, danger = false, confirmer }: { action: string; label: string; champs?: Record<string, string>; danger?: boolean; confirmer?: string }) => (
  <form method="post" action={action} style="display:inline;margin:0" onsubmit={confirmer ? `return confirm(${JSON.stringify(confirmer)})` : undefined}>
    {Object.entries(champs).map(([k, v]) => <input type="hidden" name={k} value={v} />)}
    <button type="submit" class="btn petit" style={`padding:6px 12px;font-size:14px;${danger ? 'background:#A65C50' : ''}`}>{label}</button>
  </form>
)

const Tableau = ({ entetes, children, vide }: { entetes: string[]; children: Child; vide?: boolean }) => (
  <div class="boite defile" style="padding:8px 12px">
    {vide ? <p style="padding:12px;margin:0" class="gris">Rien pour le moment.</p> : <table><thead><tr>{entetes.map((e) => <th>{e}</th>)}</tr></thead><tbody>{children}</tbody></table>}
  </div>
)

const Exemple = ({ v }: { v?: number }) => (v ? <span style="font-size:12px;background:#FBF1D6;border-radius:6px;padding:1px 6px;margin-left:6px">exemple</span> : null)

const optionsClasses = (classes: Classe[], choisie?: string | null, vide = 'Toute l\'école') => (
  <>{<option value="">{vide}</option>}{classes.map((cl) => <option value={cl.slug} selected={cl.slug === choisie}>{cl.nom}</option>)}</>
)

export function routesAdmin(app: App) {
  // ----- Connexion -----
  app.use('/admin/*', async (c, next) => {
    if (c.req.path === '/admin/connexion') return next()
    const mdp = c.env.ADMIN_MOT_DE_PASSE
    if (mdp && getCookie(c, 'admin') === (await jeton(mdp))) return next()
    return c.html(
      <Layout titre="Administration">
        <div class="wrap" style="max-width:520px;padding-top:30px">
          <div class="boite" style="padding:30px">
            <div style="display:flex;justify-content:space-between;align-items:flex-end"><h1 style="font-size:38px">Administration</h1><Crayonne largeur={44} /></div>
            {!mdp
              ? <p class="erreur" style="margin-top:16px">L'administration est désactivée : définissez le secret <code>ADMIN_MOT_DE_PASSE</code> (fichier .dev.vars en local, <code>wrangler secret put</code> en ligne).</p>
              : (
                <form method="post" action="/admin/connexion" style="margin-top:16px">
                  <input type="hidden" name="retour" value={c.req.path} />
                  {c.req.query('erreur') ? <p class="erreur">Mot de passe incorrect.</p> : null}
                  <div class="champ"><label for="mdp">Mot de passe</label><input id="mdp" name="mdp" type="password" required autocomplete="current-password" /></div>
                  <button class="btn" type="submit">Entrer</button>
                </form>
              )}
          </div>
        </div>
      </Layout>, mdp ? 401 : 503,
    )
  })
  app.get('/admin', (c) => c.redirect('/admin/'))

  app.post('/admin/connexion', async (c) => {
    const { lire } = await formulaire(c)
    const mdp = c.env.ADMIN_MOT_DE_PASSE
    const retour = lire('retour', 100).startsWith('/admin') ? lire('retour', 100) : '/admin/'
    if (!mdp || lire('mdp', 200) !== mdp) return c.redirect('/admin/?erreur=1')
    setCookie(c, 'admin', await jeton(mdp), { httpOnly: true, secure: new URL(c.req.url).protocol === 'https:', sameSite: 'Strict', path: '/admin', maxAge: 60 * 60 * 12 })
    return c.redirect(retour === '/admin/connexion' ? '/admin/' : retour)
  })
  app.post('/admin/deconnexion', (c) => { deleteCookie(c, 'admin', { path: '/admin' }); return c.redirect('/') })

  // ----- Tableau de bord -----
  app.get('/admin/', async (c) => {
    const compte = async (sql: string) => (await c.env.DB.prepare(sql).first<{ n: number }>())?.n ?? 0
    const [attente, publies, absences, preins, messages, abonnes, exemples] = await Promise.all([
      compte("SELECT COUNT(*) AS n FROM articles WHERE statut = 'attente'"), compte("SELECT COUNT(*) AS n FROM articles WHERE statut = 'publie'"),
      compte("SELECT COUNT(*) AS n FROM absences WHERE recue_le >= date('now', '-7 days')"), compte("SELECT COUNT(*) AS n FROM preinscriptions WHERE statut = 'nouvelle'"),
      compte('SELECT COUNT(*) AS n FROM messages'), compte('SELECT COUNT(*) AS n FROM abonnements WHERE actif = 1'), compte('SELECT COUNT(*) AS n FROM articles WHERE exemple = 1'),
    ])
    const tuiles: [string, number, string, string][] = [
      ['Articles à valider', attente, '/admin/articles?statut=attente', couleurs.beurre], ['Articles en ligne', publies, '/admin/articles', couleurs.sauge],
      ['Absences (7 jours)', absences, '/admin/absences', couleurs.rose], ['Nouvelles pré-inscriptions', preins, '/admin/preinscriptions', couleurs.lavande],
      ['Messages reçus', messages, '/admin/messages', couleurs.bleu], ['Familles abonnées', abonnes, '/admin/abonnements', couleurs.peche],
    ]
    return vue(c, 'Tableau de bord', '/admin', <>
      {exemples ? <p class="note" style="margin-bottom:20px">Le site contient des contenus d'exemple ({exemples} articles). Avant la mise en ligne : <code>npm run db:clean-exemples:remote</code>.</p> : null}
      <div class="grille etroite">
        {tuiles.map(([l, n, h, f]) => <a class="carte" href={h} style={`background:${f};padding:22px`}><div class="titre" style="font-size:40px">{n}</div><div style="font-weight:700">{l}</div></a>)}
      </div>
      <p style="margin-top:24px"><a class="btn" href="/admin/simulateur">Tester l'assistant WhatsApp</a></p>
    </>)
  })

  // ----- Articles -----
  app.get('/admin/articles', async (c) => {
    const statut = c.req.query('statut')
    const where = statut && ['attente', 'publie', 'retire'].includes(statut) ? 'WHERE a.statut = ?' : ''
    const st = c.env.DB.prepare(`SELECT a.*, c.nom AS classe_nom, (SELECT COUNT(*) FROM photos p WHERE p.article_id = a.id) AS nb_photos FROM articles a LEFT JOIN classes c ON c.slug = a.classe_slug ${where} ORDER BY a.statut = 'attente' DESC, a.cree_le DESC LIMIT 200`)
    const liste = (await (where ? st.bind(statut) : st).all<Article>()).results
    const validation = (await reglage(c.env, 'validation_direction')) === '1'
    const noms: Record<string, string> = { attente: 'À valider', publie: 'En ligne', retire: 'Retiré' }
    return vue(c, 'Articles', '/admin/articles', <>
      <div class="boite" style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;margin-bottom:18px">
        <div><strong>Validation par la direction : {validation ? 'activée' : 'désactivée'}</strong><br /><span class="gris" style="font-size:15px">Activée, les articles envoyés par les enseignants attendent la validation avant d'être en ligne.</span></div>
        <Action action="/admin/reglages" label={validation ? 'Désactiver' : 'Activer'} champs={{ cle: 'validation_direction', valeur: validation ? '0' : '1' }} />
      </div>
      <nav class="sousnav" style="margin-bottom:14px">
        {[['', 'Tous'], ['attente', 'À valider'], ['publie', 'En ligne'], ['retire', 'Retirés']].map(([v, l]) => <a href={v ? `/admin/articles?statut=${v}` : '/admin/articles'} aria-current={(statut ?? '') === v ? 'page' : undefined} style={(statut ?? '') === v ? `background:${couleurs.beurre}` : ''}>{l}</a>)}
      </nav>
      <Tableau entetes={['Date', 'Article', 'Classe', 'Visibilité', 'État', 'Actions']} vide={!liste.length}>
        {liste.map((a) => (
          <tr>
            <td>{dateCourte(a.cree_le)} {a.cree_le.slice(0, 4)}</td>
            <td><a href={`/articles/${a.id}`} target="_blank" style="font-weight:700">{a.titre}</a><Exemple v={a.exemple} /><div class="gris" style="font-size:13px">{a.auteur_nom ?? ''} · {a.nb_photos} photo(s)</div></td>
            <td>{a.classe_nom ?? "Toute l'école"}</td>
            <td>{a.visibilite === 'familles' ? 'Familles' : 'Tout le monde'}</td>
            <td><strong>{noms[a.statut]}</strong></td>
            <td style="white-space:nowrap">
              {a.statut !== 'publie' ? <Action action={`/admin/articles/${a.id}/statut`} label={a.statut === 'attente' ? 'Valider' : 'Remettre en ligne'} champs={{ statut: 'publie' }} /> : null}{' '}
              {a.statut !== 'retire' ? <Action action={`/admin/articles/${a.id}/statut`} label="Retirer" champs={{ statut: 'retire' }} danger confirmer="Retirer cet article du site ?" /> : null}
            </td>
          </tr>
        ))}
      </Tableau>
    </>)
  })

  app.post('/admin/articles/:id/statut', async (c) => {
    const { lire } = await formulaire(c)
    const statut = lire('statut', 10)
    const id = Number(c.req.param('id'))
    if (!['publie', 'retire', 'attente'].includes(statut)) return c.redirect('/admin/articles')
    await c.env.DB.prepare('UPDATE articles SET statut = ? WHERE id = ?').bind(statut, id).run()
    if (statut === 'publie') await notifierAbonnes(c.env, id)
    return c.redirect(c.req.header('referer')?.includes('/admin/articles') ? c.req.header('referer')! : '/admin/articles')
  })

  app.post('/admin/reglages', async (c) => {
    const { lire } = await formulaire(c)
    if (lire('cle', 40) === 'validation_direction') {
      await c.env.DB.prepare("INSERT INTO reglages (cle, valeur) VALUES ('validation_direction', ?) ON CONFLICT(cle) DO UPDATE SET valeur = excluded.valeur").bind(lire('valeur', 1) === '1' ? '1' : '0').run()
    }
    return c.redirect('/admin/articles')
  })

  // ----- Agenda -----
  app.get('/admin/agenda', async (c) => {
    const [classes, evs] = await Promise.all([toutesClasses(c.env), c.env.DB.prepare('SELECT * FROM evenements ORDER BY date_debut DESC LIMIT 200').all<Evenement>()])
    return vue(c, 'Agenda', '/admin/agenda', <>
      <form method="post" action="/admin/agenda" class="boite" style="margin-bottom:20px">
        <h2 style="font-size:24px;margin-bottom:12px">Ajouter un événement</h2>
        <div class="champs">
          <div class="champ"><label for="e-titre">Titre *</label><input id="e-titre" name="titre" required /></div>
          <div class="champ"><label for="e-type">Type</label><select id="e-type" name="type">{(['ecole', 'classe', 'ogec', 'vacances'] as const).map((t) => <option value={t}>{nomType[t]}</option>)}</select></div>
          <div class="champ"><label for="e-classe">Classe (si type « Classes »)</label><select id="e-classe" name="classe">{optionsClasses(classes, null, '—')}</select></div>
          <div class="champ"><label for="e-debut">Date *</label><input id="e-debut" name="date_debut" type="date" required /></div>
          <div class="champ"><label for="e-fin">Jusqu'au (facultatif)</label><input id="e-fin" name="date_fin" type="date" /></div>
          <div class="champ"><label for="e-horaire">Horaire</label><input id="e-horaire" name="horaire" placeholder="ex. 14 h – 18 h" /></div>
          <div class="champ"><label for="e-lieu">Lieu</label><input id="e-lieu" name="lieu" /></div>
          <div class="champ"><label for="e-lien">Lien billetterie</label><input id="e-lien" name="lien" type="url" placeholder="https://www.helloasso.com/…" /></div>
        </div>
        <button class="btn" type="submit">Ajouter</button>
      </form>
      <Tableau entetes={['Date', 'Événement', 'Type', 'Lieu', '']} vide={!evs.results.length}>
        {evs.results.map((e) => (
          <tr><td style="white-space:nowrap">{e.date_debut}{e.date_fin ? ` → ${e.date_fin}` : ''}</td><td><strong>{e.titre}</strong><Exemple v={e.exemple} /></td>
            <td>{nomType[e.type]}{e.classe_slug ? ` (${e.classe_slug.toUpperCase()})` : ''}</td><td>{e.lieu ?? ''}</td>
            <td><Action action={`/admin/agenda/${e.id}/supprimer`} label="Supprimer" danger confirmer="Supprimer cet événement ?" /></td></tr>
        ))}
      </Tableau>
    </>)
  })
  app.post('/admin/agenda', async (c) => {
    const { lire } = await formulaire(c)
    const type = ['ecole', 'classe', 'ogec', 'vacances'].includes(lire('type')) ? lire('type') : 'ecole'
    const lien = /^https?:\/\//.test(lire('lien', 300)) ? lire('lien', 300) : null
    if (lire('titre') && /^\d{4}-\d{2}-\d{2}$/.test(lire('date_debut'))) {
      await c.env.DB.prepare('INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien) VALUES (?,?,?,?,?,?,?,?)')
        .bind(lire('titre', 150), lire('date_debut'), /^\d{4}-\d{2}-\d{2}$/.test(lire('date_fin')) ? lire('date_fin') : null, type, type === 'classe' ? lire('classe') || null : null, lire('lieu', 150) || null, lire('horaire', 60) || null, lien).run()
    }
    return c.redirect('/admin/agenda')
  })
  app.post('/admin/agenda/:id/supprimer', async (c) => {
    await c.env.DB.prepare('DELETE FROM evenements WHERE id = ?').bind(Number(c.req.param('id'))).run()
    return c.redirect('/admin/agenda')
  })

  // ----- Alertes -----
  app.get('/admin/alertes', async (c) => {
    const { results } = await c.env.DB.prepare('SELECT * FROM alertes ORDER BY id DESC').all<{ id: number; texte: string; active: number; cree_le: string; exemple: number }>()
    return vue(c, 'Bandeau d\'alerte', '/admin/alertes', <>
      <p class="doux">Le bandeau actif le plus récent s'affiche en haut de toutes les pages (fermeture exceptionnelle, neige, grève…).</p>
      <form method="post" action="/admin/alertes" class="boite" style="margin:16px 0 20px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
        <div style="flex:1 1 320px"><label for="al-texte">Nouveau message</label><input id="al-texte" name="texte" required placeholder="ex. École fermée vendredi en raison de la neige." /></div>
        <button class="btn" type="submit">Publier le bandeau</button>
      </form>
      <Tableau entetes={['Message', 'État', '']} vide={!results.length}>
        {results.map((a) => (
          <tr><td>{a.texte}<Exemple v={a.exemple} /><div class="gris" style="font-size:13px">{a.cree_le}</div></td><td><strong>{a.active ? 'Affiché' : 'Masqué'}</strong></td>
            <td style="white-space:nowrap"><Action action={`/admin/alertes/${a.id}/basculer`} label={a.active ? 'Masquer' : 'Afficher'} />{' '}<Action action={`/admin/alertes/${a.id}/supprimer`} label="Supprimer" danger /></td></tr>
        ))}
      </Tableau>
    </>)
  })
  app.post('/admin/alertes', async (c) => {
    const { lire } = await formulaire(c)
    if (lire('texte')) await c.env.DB.prepare('INSERT INTO alertes (texte, active) VALUES (?, 1)').bind(lire('texte', 300)).run()
    return c.redirect('/admin/alertes')
  })
  app.post('/admin/alertes/:id/basculer', async (c) => {
    await c.env.DB.prepare('UPDATE alertes SET active = 1 - active WHERE id = ?').bind(Number(c.req.param('id'))).run()
    return c.redirect('/admin/alertes')
  })
  app.post('/admin/alertes/:id/supprimer', async (c) => {
    await c.env.DB.prepare('DELETE FROM alertes WHERE id = ?').bind(Number(c.req.param('id'))).run()
    return c.redirect('/admin/alertes')
  })

  // ----- Membres (numéros autorisés à publier) -----
  app.get('/admin/membres', async (c) => {
    const [classes, { results }] = await Promise.all([toutesClasses(c.env), c.env.DB.prepare('SELECT * FROM membres ORDER BY role, nom').all<Membre & { exemple: number }>()])
    return vue(c, 'Membres', '/admin/membres', <>
      <p class="doux">Les numéros WhatsApp de l'équipe autorisés à publier. Tout autre numéro est traité comme un parent (signalement d'absence).</p>
      <form method="post" action="/admin/membres" class="boite" style="margin:16px 0 20px">
        <div class="champs">
          <div class="champ"><label for="m-nom">Nom *</label><input id="m-nom" name="nom" required placeholder="ex. Mme Martin" /></div>
          <div class="champ"><label for="m-tel">Numéro WhatsApp *</label><input id="m-tel" name="telephone" required placeholder="06 12 34 56 78" /></div>
          <div class="champ"><label for="m-role">Rôle</label><select id="m-role" name="role"><option value="enseignant">Enseignant(e)</option><option value="direction">Direction</option><option value="ogec">OGEC</option><option value="cantine">Cantine</option></select></div>
          <div class="champ"><label for="m-classe">Classe</label><select id="m-classe" name="classe">{optionsClasses(classes, null, '—')}</select></div>
        </div>
        <div class="champ"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="recoit_absences" value="1" /> Reçoit toutes les absences</label></div>
        <button class="btn" type="submit">Ajouter</button>
      </form>
      <Tableau entetes={['Nom', 'Numéro', 'Rôle', 'Classe', 'Absences', '']} vide={!results.length}>
        {results.map((m) => (
          <tr><td><strong>{m.nom}</strong><Exemple v={m.exemple} /></td><td>+{m.telephone}</td><td>{m.role}</td><td>{m.classe_slug?.toUpperCase() ?? '—'}</td><td>{m.recoit_absences ? 'toutes' : m.role === 'enseignant' ? 'sa classe' : '—'}</td>
            <td><Action action={`/admin/membres/${m.telephone}/supprimer`} label="Retirer" danger confirmer="Retirer ce numéro ?" /></td></tr>
        ))}
      </Tableau>
    </>)
  })
  app.post('/admin/membres', async (c) => {
    const { lire } = await formulaire(c)
    let tel = lire('telephone', 30).replace(/\D/g, '')
    if (tel.startsWith('0') && tel.length === 10) tel = `33${tel.slice(1)}`
    const role = ['enseignant', 'direction', 'ogec', 'cantine'].includes(lire('role')) ? lire('role') : 'enseignant'
    if (lire('nom') && tel.length >= 10) {
      await c.env.DB.prepare('INSERT OR REPLACE INTO membres (telephone, nom, role, classe_slug, recoit_absences) VALUES (?, ?, ?, ?, ?)')
        .bind(tel, lire('nom', 100), role, lire('classe') || null, lire('recoit_absences') === '1' ? 1 : 0).run()
    }
    return c.redirect('/admin/membres')
  })
  app.post('/admin/membres/:tel/supprimer', async (c) => {
    await c.env.DB.prepare('DELETE FROM membres WHERE telephone = ?').bind(c.req.param('tel')).run()
    return c.redirect('/admin/membres')
  })

  // ----- Classes : codes familles et infos -----
  app.get('/admin/classes', async (c) => {
    const classes = await toutesClasses(c.env)
    return vue(c, 'Classes et codes familles', '/admin/classes', <>
      <p class="doux">Le code familles donne accès aux photos nettes de la classe. Changez-le si besoin : les familles devront saisir le nouveau.</p>
      <div class="grille" style="margin-top:16px">
        {classes.map((cl) => (
          <form method="post" action={`/admin/classes/${cl.slug}`} class="boite" style={`border-top:8px solid ${cl.couleur}`}>
            <h2 style="font-size:26px;margin-bottom:12px">{cl.nom}</h2>
            <div class="champ"><label>Code familles</label><input name="code_familles" value={cl.code_familles ?? ''} /></div>
            <div class="champ"><label>Enseignant(e)</label><input name="enseignant" value={cl.enseignant ?? ''} /></div>
            <div class="champs"><div class="champ"><label>Élèves</label><input name="nb_eleves" type="number" min="0" value={cl.nb_eleves?.toString() ?? ''} /></div>
              <div class="champ"><label>Salle</label><input name="salle" value={cl.salle ?? ''} /></div></div>
            <div class="champ"><label>Phrase d'accueil</label><textarea name="intro" style="min-height:70px">{cl.intro ?? ''}</textarea></div>
            <div class="champ"><label>Le mot de l'enseignant(e)</label><textarea name="mot" style="min-height:70px">{cl.mot ?? ''}</textarea></div>
            <button class="btn petit" type="submit">Enregistrer</button>
          </form>
        ))}
      </div>
    </>)
  })
  app.post('/admin/classes/:slug', async (c) => {
    const { lire } = await formulaire(c)
    const n = Number(lire('nb_eleves', 4))
    await c.env.DB.prepare('UPDATE classes SET code_familles = ?, enseignant = ?, nb_eleves = ?, salle = ?, intro = ?, mot = ? WHERE slug = ?')
      .bind(lire('code_familles', 40) || null, lire('enseignant', 80) || null, n > 0 ? n : null, lire('salle', 60) || null, lire('intro', 400) || null, lire('mot', 600) || null, c.req.param('slug')).run()
    return c.redirect('/admin/classes')
  })

  // ----- Absences -----
  app.get('/admin/absences', async (c) => {
    const { results } = await c.env.DB.prepare('SELECT * FROM absences ORDER BY recue_le DESC LIMIT 200').all<{ telephone_parent: string; message: string; classe_slug: string; recue_le: string; exemple: number }>()
    return vue(c, 'Absences reçues', '/admin/absences', (
      <Tableau entetes={['Reçue le', 'Classe', 'Message', 'Parent']} vide={!results.length}>
        {results.map((a) => <tr><td style="white-space:nowrap">{a.recue_le}</td><td>{a.classe_slug?.toUpperCase()}</td><td>{a.message}<Exemple v={a.exemple} /></td><td>+{a.telephone_parent}</td></tr>)}
      </Tableau>
    ))
  })

  // ----- Pré-inscriptions -----
  app.get('/admin/preinscriptions', async (c) => {
    const { results } = await c.env.DB.prepare('SELECT * FROM preinscriptions ORDER BY cree_le DESC').all<Record<string, any>>()
    return vue(c, 'Pré-inscriptions', '/admin/preinscriptions', (
      <Tableau entetes={['Reçue le', 'Enfant', 'Classe', 'Parent', 'Visite', 'État']} vide={!results.length}>
        {results.map((p) => (
          <tr><td style="white-space:nowrap">{p.cree_le.slice(0, 10)}</td>
            <td><strong>{p.enfant_prenom} {p.enfant_nom}</strong><Exemple v={p.exemple} /><div class="gris" style="font-size:13px">{p.date_naissance ?? ''}</div>{p.message ? <div style="font-size:14px">« {p.message} »</div> : null}</td>
            <td>{p.classe_souhaitee}<div class="gris" style="font-size:13px">{p.rentree}</div></td>
            <td>{p.parent_nom}<div style="font-size:14px">{p.telephone}<br />{p.email ?? ''}</div></td><td>{p.visite ? 'oui' : 'non'}</td>
            <td><form method="post" action={`/admin/preinscriptions/${p.id}`} style="margin:0"><select name="statut" onchange="this.form.submit()" style="padding:6px">
              {[['nouvelle', 'Nouvelle'], ['contactee', 'Contactée'], ['inscrite', 'Inscrite']].map(([v, l]) => <option value={v} selected={p.statut === v}>{l}</option>)}</select></form></td></tr>
        ))}
      </Tableau>
    ))
  })
  app.post('/admin/preinscriptions/:id', async (c) => {
    const { lire } = await formulaire(c)
    if (['nouvelle', 'contactee', 'inscrite'].includes(lire('statut'))) await c.env.DB.prepare('UPDATE preinscriptions SET statut = ? WHERE id = ?').bind(lire('statut'), Number(c.req.param('id'))).run()
    return c.redirect('/admin/preinscriptions')
  })

  // ----- Messages du formulaire de contact -----
  app.get('/admin/messages', async (c) => {
    const { results } = await c.env.DB.prepare('SELECT * FROM messages ORDER BY cree_le DESC LIMIT 200').all<Record<string, any>>()
    return vue(c, 'Messages reçus', '/admin/messages', (
      <Tableau entetes={['Reçu le', 'De', 'Sujet', 'Message']} vide={!results.length}>
        {results.map((m) => <tr><td style="white-space:nowrap">{m.cree_le}</td><td><strong>{m.nom}</strong><Exemple v={m.exemple} /><div style="font-size:14px">{m.contact}</div></td><td>{m.sujet}</td><td style="white-space:pre-line">{m.message}</td></tr>)}
      </Tableau>
    ))
  })

  // ----- Bénévoles OGEC -----
  app.get('/admin/benevoles', async (c) => {
    const [creneaux, inscrits] = await Promise.all([
      c.env.DB.prepare('SELECT * FROM creneaux ORDER BY date').all<Record<string, any>>(),
      c.env.DB.prepare('SELECT * FROM benevoles ORDER BY cree_le').all<Record<string, any>>(),
    ])
    return vue(c, 'Bénévoles de l\'OGEC', '/admin/benevoles', <>
      <form method="post" action="/admin/creneaux" class="boite" style="margin-bottom:20px">
        <h2 style="font-size:24px;margin-bottom:12px">Ouvrir un créneau</h2>
        <div class="champs">
          <div class="champ"><label>Mission *</label><input name="titre" required placeholder="ex. Tenir le stand crêpes" /></div>
          <div class="champ"><label>Date *</label><input name="date" type="date" required /></div>
          <div class="champ"><label>Horaire *</label><input name="horaire" required placeholder="14 h – 16 h" /></div>
          <div class="champ"><label>Places</label><input name="places" type="number" min="1" value="4" /></div>
        </div>
        <button class="btn" type="submit">Ajouter</button>
      </form>
      <div class="grille">
        {creneaux.results.map((cr) => {
          const liste = inscrits.results.filter((b) => b.creneau_id === cr.id)
          return (
            <div class="boite">
              <div class="etiquette" style="color:#5E4F94">{cr.date} · {cr.horaire}</div>
              <h3 style="margin:4px 0 8px">{cr.titre}<Exemple v={cr.exemple} /></h3>
              <div style="font-weight:700">{liste.length} / {cr.places} inscrit(s)</div>
              <ul style="padding-left:20px">{liste.map((b) => <li>{b.nom} – {b.contact}</li>)}</ul>
              <Action action={`/admin/creneaux/${cr.id}/supprimer`} label="Supprimer le créneau" danger confirmer="Supprimer ce créneau et ses inscriptions ?" />
            </div>
          )
        })}
      </div>
    </>)
  })
  app.post('/admin/creneaux', async (c) => {
    const { lire } = await formulaire(c)
    if (lire('titre') && /^\d{4}-\d{2}-\d{2}$/.test(lire('date')) && lire('horaire')) {
      await c.env.DB.prepare('INSERT INTO creneaux (titre, date, horaire, places) VALUES (?, ?, ?, ?)').bind(lire('titre', 120), lire('date'), lire('horaire', 40), Math.max(1, Number(lire('places', 3)) || 4)).run()
    }
    return c.redirect('/admin/benevoles')
  })
  app.post('/admin/creneaux/:id/supprimer', async (c) => {
    const id = Number(c.req.param('id'))
    await c.env.DB.batch([c.env.DB.prepare('DELETE FROM benevoles WHERE creneau_id = ?').bind(id), c.env.DB.prepare('DELETE FROM creneaux WHERE id = ?').bind(id)])
    return c.redirect('/admin/benevoles')
  })

  // ----- Abonnements et notifications -----
  app.get('/admin/abonnements', async (c) => {
    const [abos, notifs] = await Promise.all([
      c.env.DB.prepare('SELECT * FROM abonnements ORDER BY cree_le DESC').all<Record<string, any>>(),
      c.env.DB.prepare('SELECT n.*, a.titre, ab.contact FROM notifications n JOIN articles a ON a.id = n.article_id JOIN abonnements ab ON ab.id = n.abonnement_id ORDER BY n.id DESC LIMIT 50').all<Record<string, any>>(),
    ])
    return vue(c, 'Abonnements', '/admin/abonnements', <>
      <p class="note">Envoi simulé : les notifications sont notées ici mais pas encore envoyées. Plus tard, branchement WhatsApp (modèle de message validé par Meta) ou Web Push.</p>
      <h2 style="font-size:26px;margin:24px 0 12px">Familles abonnées</h2>
      <Tableau entetes={['Depuis', 'Classe', 'Canal', 'Contact', '']} vide={!abos.results.length}>
        {abos.results.map((a) => <tr><td>{a.cree_le.slice(0, 10)}</td><td>{a.classe_slug?.toUpperCase() ?? "Toute l'école"}</td><td>{a.canal}</td><td>{a.contact}<Exemple v={a.exemple} /></td>
          <td><Action action={`/admin/abonnements/${a.id}/supprimer`} label="Désinscrire" danger /></td></tr>)}
      </Tableau>
      <h2 style="font-size:26px;margin:24px 0 12px">Dernières notifications (simulées)</h2>
      <Tableau entetes={['Date', 'Article', 'Destinataire', 'Canal', 'État']} vide={!notifs.results.length}>
        {notifs.results.map((n) => <tr><td>{n.cree_le}</td><td>{n.titre}</td><td>{n.contact}</td><td>{n.canal}</td><td>{n.statut}</td></tr>)}
      </Tableau>
    </>)
  })
  app.post('/admin/abonnements/:id/supprimer', async (c) => {
    const id = Number(c.req.param('id'))
    await c.env.DB.batch([c.env.DB.prepare('DELETE FROM notifications WHERE abonnement_id = ?').bind(id), c.env.DB.prepare('DELETE FROM abonnements WHERE id = ?').bind(id)])
    return c.redirect('/admin/abonnements')
  })

  // ----- Textes du site -----
  app.get('/admin/textes', async (c) => {
    const { results } = await c.env.DB.prepare('SELECT * FROM contenus ORDER BY cle').all<{ cle: string; titre: string; texte: string; exemple: number }>()
    return vue(c, 'Textes du site', '/admin/textes', <>
      <p class="doux">Mise en forme simple : une ligne vide sépare les paragraphes, « ## » au début d'une ligne fait un titre, « - » une liste.</p>
      <div style="display:flex;flex-direction:column;gap:16px;margin-top:16px">
        {results.map((t) => (
          <form method="post" action={`/admin/textes/${t.cle}`} class="boite">
            <div class="gris" style="font-size:13px;font-weight:700">{t.cle}<Exemple v={t.exemple} /></div>
            <div class="champ"><label>Titre</label><input name="titre" value={t.titre} /></div>
            <div class="champ"><label>Texte</label><textarea name="texte" style="min-height:140px">{t.texte}</textarea></div>
            <button class="btn petit" type="submit">Enregistrer</button>
          </form>
        ))}
      </div>
    </>)
  })
  app.post('/admin/textes/:cle', async (c) => {
    const { lire } = await formulaire(c)
    await c.env.DB.prepare('UPDATE contenus SET titre = ?, texte = ?, exemple = 0 WHERE cle = ?').bind(lire('titre', 200), lire('texte', 20000), c.req.param('cle')).run()
    return c.redirect('/admin/textes')
  })

  // ----- FAQ -----
  app.get('/admin/faq', async (c) => {
    const { results } = await c.env.DB.prepare('SELECT * FROM faq ORDER BY ordre, id').all<{ id: number; question: string; reponse: string; mots_cles: string; exemple: number }>()
    return vue(c, 'Questions fréquentes', '/admin/faq', <>
      <p class="doux">Ces questions alimentent l'aide « Pose ta question ». Les mots-clés aident à trouver la bonne réponse.</p>
      <form method="post" action="/admin/faq" class="boite" style="margin:16px 0 20px">
        <div class="champ"><label>Question *</label><input name="question" required /></div>
        <div class="champ"><label>Réponse *</label><textarea name="reponse" required /></div>
        <div class="champ"><label>Mots-clés</label><input name="mots_cles" placeholder="garderie matin soir horaires" /></div>
        <button class="btn" type="submit">Ajouter</button>
      </form>
      <Tableau entetes={['Question', 'Réponse', 'Mots-clés', '']} vide={!results.length}>
        {results.map((f) => <tr><td><strong>{f.question}</strong><Exemple v={f.exemple} /></td><td>{f.reponse}</td><td class="gris">{f.mots_cles}</td>
          <td><Action action={`/admin/faq/${f.id}/supprimer`} label="Supprimer" danger /></td></tr>)}
      </Tableau>
    </>)
  })
  app.post('/admin/faq', async (c) => {
    const { lire } = await formulaire(c)
    if (lire('question') && lire('reponse')) await c.env.DB.prepare('INSERT INTO faq (question, reponse, mots_cles, ordre) VALUES (?, ?, ?, 99)').bind(lire('question', 300), lire('reponse', 2000), lire('mots_cles', 300)).run()
    return c.redirect('/admin/faq')
  })
  app.post('/admin/faq/:id/supprimer', async (c) => {
    await c.env.DB.prepare('DELETE FROM faq WHERE id = ?').bind(Number(c.req.param('id'))).run()
    return c.redirect('/admin/faq')
  })

  // ----- Simulateur WhatsApp -----
  app.get('/admin/apercu/*', (c) => {
    const svg = illustrationExemple(c.req.path.slice('/admin/apercu/'.length))
    return svg ? c.body(svg, 200, { 'Content-Type': 'image/svg+xml; charset=utf-8' }) : c.notFound()
  })

  app.get('/admin/simulateur', async (c) => {
    const membres = (await c.env.DB.prepare('SELECT * FROM membres ORDER BY role, nom').all<Membre>()).results
    const parents = [['33699000001', 'Parent A (numéro inconnu)'], ['33699000002', 'Parent B (numéro inconnu)']]
    const tel = (c.req.query('tel') ?? membres[0]?.telephone ?? parents[0][0]).replace(/\D/g, '')
    const moi = membres.find((m) => m.telephone === tel)
    const msgs = (await c.env.DB.prepare('SELECT * FROM simulateur_messages WHERE telephone = ? ORDER BY id').bind(tel).all<{ id: number; sens: string; contenu: string; cree_le: string }>()).results
    const conv = await c.env.DB.prepare('SELECT etape FROM conversations WHERE telephone = ?').bind(tel).first<{ etape: string }>()
    const autres = (await c.env.DB.prepare("SELECT telephone, COUNT(*) AS n FROM simulateur_messages WHERE sens = 'sortant' AND telephone != ? GROUP BY telephone").bind(tel).all<{ telephone: string; n: number }>()).results
    const nomDe = (t: string) => membres.find((m) => m.telephone === t)?.nom ?? parents.find(([p]) => p === t)?.[1] ?? `+${t}`
    const derniere = msgs.map((m) => m.sens).lastIndexOf('sortant')
    return vue(c, 'Simulateur WhatsApp', '/admin/simulateur', (
      <div class="deux">
        <div class="principal" style="flex-basis:400px;max-width:460px">
          <div style="border-radius:28px;overflow:hidden;box-shadow:0 18px 40px rgba(46,51,80,.18);font-family:-apple-system,'Segoe UI',Roboto,sans-serif;background:#EFE7DD">
            <div style="background:#075E54;color:#fff;padding:14px;display:flex;align-items:center;gap:12px">
              <div style="width:40px;height:40px;border-radius:50%;background:#F6D5D0;display:flex;align-items:center;justify-content:center;color:#2E3350;font-weight:700">É</div>
              <div><div style="font-weight:600;font-size:17px">École Saint-Joseph</div><div style="font-size:13px;opacity:.85">assistant automatique · vous êtes {nomDe(tel)}</div></div>
            </div>
            <style>{raw('#fil>*{flex-shrink:0}')}</style>
            <div id="fil" style="padding:14px 12px;display:flex;flex-direction:column;gap:8px;min-height:420px;max-height:560px;overflow-y:auto">
              {!msgs.length ? <div style="align-self:center;background:#FFF6D6;border-radius:10px;padding:8px 12px;font-size:14px;color:#5C4800;text-align:center">Écrivez un message ou envoyez une image pour commencer.</div> : null}
              {msgs.map((m, i) => <Bulle m={m} active={i === derniere} tel={tel} />)}
            </div>
            <div style="padding:10px;background:#F0F2F5;display:flex;flex-direction:column;gap:8px">
              <form method="post" action="/admin/simulateur" style="display:flex;gap:8px;margin:0">
                <input type="hidden" name="tel" value={tel} /><input type="hidden" name="type" value="text" />
                <input name="texte" required placeholder="Message" autocomplete="off" style="border-radius:24px;border:0" />
                <button type="submit" aria-label="Envoyer" style="width:46px;height:46px;flex:0 0 auto;border-radius:50%;border:0;background:#00A884;color:#fff;font-size:20px;cursor:pointer">➤</button>
              </form>
              <form method="post" action="/admin/simulateur" style="display:flex;gap:8px;margin:0;flex-wrap:wrap">
                <input type="hidden" name="tel" value={tel} /><input type="hidden" name="type" value="image" />
                <select name="image" style="flex:1 1 120px;border-radius:24px;border:0">{MOTIFS.map((m) => <option value={m}>Image : {m}</option>)}</select>
                <input name="legende" placeholder="Légende (facultatif)" style="flex:2 1 160px;border-radius:24px;border:0" />
                <button type="submit" class="btn petit" style="background:#00A884">📷 Envoyer</button>
              </form>
            </div>
          </div>
        </div>
        <aside>
          <form method="get" action="/admin/simulateur" class="boite">
            <label for="sim-tel">Je suis…</label>
            <select id="sim-tel" name="tel" onchange="this.form.submit()">
              <optgroup label="Équipe (peut publier)">{membres.map((m) => <option value={m.telephone} selected={m.telephone === tel}>{m.nom} · {m.role}{m.classe_slug ? ` ${m.classe_slug.toUpperCase()}` : ''}</option>)}</optgroup>
              <optgroup label="Parents (signalent une absence)">{parents.map(([t, n]) => <option value={t} selected={t === tel}>{n}</option>)}</optgroup>
            </select>
            <noscript><button class="btn petit" type="submit" style="margin-top:8px">Changer</button></noscript>
            <p class="gris" style="font-size:14px;margin:10px 0 0">{moi ? `Rôle : ${moi.role}. ` : 'Numéro inconnu : traité comme un parent. '}Étape en cours : {conv?.etape ?? 'aucune'}.</p>
          </form>
          {autres.length ? (
            <div class="boite"><h3 style="margin-bottom:8px">Messages envoyés à d'autres numéros</h3>
              <ul style="padding-left:18px;margin:0">{autres.map((a) => <li><a href={`/admin/simulateur?tel=${a.telephone}`}>{nomDe(a.telephone)}</a> ({a.n})</li>)}</ul></div>
          ) : null}
          <div class="boite" style={`background:${couleurs.beurre};border:0`}>
            <h3 style="margin-bottom:8px">Scénarios à tester</h3>
            <ul style="padding-left:18px;margin:0;font-size:15px;display:flex;flex-direction:column;gap:6px">
              <li><strong>Publier</strong> (enseignant) : envoyez 2 ou 3 images, une phrase, puis touchez la classe et « Les familles ».</li>
              <li><strong>Modifier / retirer</strong> : touchez les boutons sous « C'est en ligne ! ».</li>
              <li><strong>Absence</strong> (parent) : « Léo a de la fièvre, il reste à la maison », puis la classe.</li>
              <li><strong>Événement</strong> (OGEC) : « Loto de l'OGEC, salle polyvalente », « Un événement », puis une date.</li>
              <li><strong>Validation</strong> : activez-la dans <a href="/admin/articles">Articles</a>, publiez en enseignant, puis regardez le fil de la direction.</li>
            </ul>
          </div>
          <form method="post" action="/admin/simulateur/effacer" class="boite" style="margin:0">
            <input type="hidden" name="tel" value={tel} />
            <button class="btn petit clair" type="submit">Effacer les conversations du simulateur</button>
          </form>
          <script>{raw("const f=document.getElementById('fil');const bas=()=>{if(f)f.scrollTop=f.scrollHeight};bas();addEventListener('load',bas)")}</script>
        </aside>
      </div>
    ))
  })

  app.post('/admin/simulateur', async (c) => {
    const { lire } = await formulaire(c)
    const tel = lire('tel', 20).replace(/\D/g, '')
    if (!tel) return c.redirect('/admin/simulateur')
    const type = lire('type', 12)
    let msg: Record<string, unknown> | null = null
    if (type === 'text' && lire('texte')) msg = { from: tel, type: 'text', text: { body: lire('texte', 1000) } }
    if (type === 'image') {
      const motif = MOTIFS.includes(lire('image')) ? lire('image') : MOTIFS[0]
      const id = `exemples/${motif}-${Math.floor(Math.random() * 900) + 100}.svg`
      msg = { from: tel, type: 'image', image: { id, ...(lire('legende') ? { caption: lire('legende', 500) } : {}) } }
    }
    if (type === 'interactive' && lire('id')) {
      const reponse = { id: lire('id', 60), title: lire('titre', 60) }
      msg = { from: tel, type: 'interactive', interactive: lire('forme') === 'list' ? { type: 'list_reply', list_reply: reponse } : { type: 'button_reply', button_reply: reponse } }
    }
    if (msg) {
      await c.env.DB.prepare("INSERT INTO simulateur_messages (telephone, sens, contenu) VALUES (?, 'entrant', ?)").bind(tel, JSON.stringify(msg)).run()
      await traiterMessage(c.env, canalSimulateur(c.env, new URL(c.req.url).origin), msg)
    }
    return c.redirect(`/admin/simulateur?tel=${tel}`)
  })

  app.post('/admin/simulateur/effacer', async (c) => {
    const { lire } = await formulaire(c)
    await c.env.DB.batch([
      c.env.DB.prepare('DELETE FROM simulateur_messages'),
      c.env.DB.prepare("DELETE FROM conversations WHERE telephone IN (SELECT telephone FROM membres) OR telephone LIKE '33699%'"),
    ])
    return c.redirect(`/admin/simulateur?tel=${lire('tel', 20).replace(/\D/g, '')}`)
  })
}

// Bulle de conversation du simulateur (messages au format de l'API WhatsApp)
function Bulle({ m, active, tel }: { m: { sens: string; contenu: string; cree_le: string }; active: boolean; tel: string }) {
  const d = JSON.parse(m.contenu)
  const heure = m.cree_le.slice(11, 16)
  const lien = (t: string) => t.split(/(https?:\/\/\S+)/).map((p) => (/^https?:\/\//.test(p) ? <a href={p.replace(/^https?:\/\/[^/]+/, '')} target="_blank" style="color:#027EB5">{p}</a> : p))
  if (m.sens === 'entrant') {
    const corps = d.type === 'text' ? d.text.body
      : d.type === 'image' ? <><img src={`/admin/apercu/${d.image.id}`} alt="" style="width:220px;border-radius:8px;display:block" />{d.image.caption ? <div style="margin-top:6px">{d.image.caption}</div> : null}</>
        : (d.interactive.list_reply ?? d.interactive.button_reply)?.title
    return <div style="align-self:flex-end;max-width:80%;background:#D9FDD3;border-radius:10px 0 10px 10px;padding:9px 12px;font-size:16px;color:#111B21;box-shadow:0 1px 1px rgba(0,0,0,.1)">{corps} <span style="font-size:11px;color:#667781">{heure} ✓✓</span></div>
  }
  const texteMsg: string = d.type === 'text' ? d.text.body : d.interactive.body.text
  const choix: { id: string; title: string; forme: string }[] = d.type !== 'interactive' ? []
    : d.interactive.type === 'button' ? d.interactive.action.buttons.map((b: any) => ({ ...b.reply, forme: 'button' }))
      : d.interactive.action.sections.flatMap((s: any) => s.rows.map((r: any) => ({ ...r, forme: 'list' })))
  return (
    <div style="align-self:flex-start;max-width:85%;width:290px;background:#fff;border-radius:0 10px 10px 10px;box-shadow:0 1px 1px rgba(0,0,0,.1);overflow:hidden">
      <div style="padding:9px 12px;font-size:16px;line-height:1.35;color:#111B21;white-space:pre-line">{lien(texteMsg)}<div style="text-align:right;font-size:11px;color:#667781;margin-top:2px">{heure}</div></div>
      {choix.map((b) => active ? (
        <form method="post" action="/admin/simulateur" style="margin:0">
          <input type="hidden" name="tel" value={tel} /><input type="hidden" name="type" value="interactive" />
          <input type="hidden" name="id" value={b.id} /><input type="hidden" name="titre" value={b.title} /><input type="hidden" name="forme" value={b.forme} />
          <button type="submit" style={`width:100%;border:0;border-top:1px solid #E9EDEF;background:#fff;padding:8px;color:${b.id.startsWith('retirer') ? '#C62828' : '#027EB5'};font-size:15px;font-weight:600;cursor:pointer;font-family:inherit`}>{b.title}</button>
        </form>
      ) : <div style="border-top:1px solid #E9EDEF;text-align:center;padding:8px;color:#8696A0;font-size:15px;font-weight:600">{b.title}</div>)}
    </div>
  )
}
