import { articles, evenementsAVenir, toutesClasses } from '../donnees'
import { Crayonne, EnTete, Icone, couleurs, encreDe, iconeClasse } from '../layout'
import { page } from '../rendu'
import type { App, Document } from '../types'
import { CarteArticle, DateBadge, FormAbonnement, GrandeCarte, Section, Texte, couleurType } from '../ui'

export function routesClasses(app: App) {
  app.get('/classes', async (c) => {
    const classes = await toutesClasses(c.env)
    return page(c, { titre: 'Nos classes', actif: 'classes' }, <>
      <EnTete titre="Nos classes" intro="Six classes, de la Toute Petite Section au CM2. Choisissez une classe pour voir ses nouvelles, ses photos et les petits mots de l'enseignant(e)." />
      <Section>
        <div class="grille">
          {classes.map((cl) => (
            <a class="carte" href={`/classes/${cl.slug}`} style={`background:${cl.couleur};padding:26px 22px;display:flex;flex-direction:column;gap:6px`}>
              <Icone nom={iconeClasse[cl.slug] ?? 'etoile'} taille={42} />
              <div class="titre" style="font-weight:600;font-size:32px;margin-top:10px">{cl.nom}</div>
              <div style="font-size:16px;color:#5A5F7D">{cl.sous_titre}</div>
              {cl.enseignant ? <div style="font-size:15px;font-weight:700;margin-top:8px">{cl.enseignant}{cl.nb_eleves ? ` · ${cl.nb_eleves} élèves` : ''}</div> : null}
            </a>
          ))}
        </div>
      </Section>
    </>)
  })

  app.get('/classes/:slug', async (c) => {
    const slug = c.req.param('slug')
    const classes = await toutesClasses(c.env)
    const classe = classes.find((x) => x.slug === slug)
    if (!classe) return c.notFound()
    const [liste, evenements, docs] = await Promise.all([
      articles(c.env, { classe: slug, limite: 20 }),
      evenementsAVenir(c.env, 5, slug),
      c.env.DB.prepare("SELECT id, titre, description FROM documents WHERE categorie = 'entrainement' AND classe_slug = ? ORDER BY ordre, id").bind(slug).all<Document>(),
    ])
    const [premier, ...autres] = liste
    return page(c, { titre: classe.nom, actif: 'classes', description: `La classe des ${classe.nom} de l'école Saint-Joseph de Maché : nouvelles, photos et agenda.` }, <>
      <section style="padding:20px 0 50px;background:linear-gradient(#EEF4FA,#FBF7F0)">
        <div class="wrap">
          <div style="font-size:14px;font-weight:700;color:#6B7090"><a href="/classes" style="color:#6B7090">Nos classes</a> › {classe.nom}</div>
          <nav style="display:flex;flex-wrap:wrap;gap:8px;margin:22px 0 8px" aria-label="Choisir une classe">
            {classes.map((x) => (
              <a href={`/classes/${x.slug}`} class="puce" aria-current={x.slug === slug ? 'page' : undefined}
                style={x.slug === slug ? `background:${x.couleur};border-color:transparent` : ''}>{x.nom}</a>
            ))}
          </nav>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:30px;margin-top:20px">
            <div style="flex:1 1 520px">
              <h1 style="margin:0 0 10px">La classe des <span style="white-space:nowrap">{classe.nom}</span></h1>
              <p class="intro" style="margin:0">{classe.intro ?? `${classe.sous_titre ?? ''}. Retrouvez ici les nouvelles de la classe, les photos et les petits mots de l'enseignant(e).`}</p>
            </div>
            {classe.enseignant ? (
              <div class="boite" style="flex:0 1 340px;display:flex;align-items:center;gap:16px;padding:18px 20px">
                <div style={`width:64px;height:64px;flex:0 0 auto;border-radius:50%;background:${classe.couleur};display:flex;align-items:center;justify-content:center;font-family:Fraunces,serif;font-size:24px;font-weight:600`}>
                  {classe.enseignant.replace(/^(Mme|M\.)\s+/, '').charAt(0)}
                </div>
                <div style="line-height:1.4"><div style="font-weight:700;font-size:17px">{classe.enseignant}</div>
                  <div style="font-size:15px;color:#6B7090">{[classe.nb_eleves ? `${classe.nb_eleves} élèves` : null, classe.salle].filter(Boolean).join(' · ')}</div></div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section style="padding:10px 0 60px">
        <div class="wrap deux">
          <div class="principal" style="display:flex;flex-direction:column;gap:24px">
            <h2 style="font-size:36px">Les nouvelles de la classe</h2>
            {premier ? <GrandeCarte a={premier} couleur={classe.couleur} /> : <p class="doux">Pas encore de nouvelles : elles arrivent bientôt !</p>}
            {autres.length ? <div class="grille">{autres.map((a) => <CarteArticle a={a} couleur={classe.couleur} avecClasse={false} />)}</div> : null}
            {liste.length ? <a href={`/actualites?classe=${slug}`} style="font-weight:700">Toutes les actualités des {classe.nom} →</a> : null}
          </div>
          <aside>
            <div style={`background:${couleurs.beurre};border-radius:22px;padding:24px;position:relative;overflow:hidden;min-height:150px`}>
              <Crayonne largeur={46} style="position:absolute;right:14px;bottom:-14px" />
              <h3>Le mot de l'enseignant(e)</h3>
              <p style="font-size:16px;line-height:1.55;margin:10px 0 0;padding-right:52px">{classe.mot ?? 'Pas de message pour le moment.'}</p>
            </div>
            <div class="boite">
              <h3 style="margin-bottom:12px">À venir</h3>
              <div style="display:flex;flex-direction:column;gap:12px;font-size:16px">
                {evenements.length ? evenements.map((e) => (
                  <div style="display:flex;gap:12px;align-items:center"><DateBadge iso={e.date_debut} fond={couleurType[e.type]} />{e.titre}</div>
                )) : <p style="margin:0">Rien de prévu pour l'instant.</p>}
              </div>
              <a href="/agenda" style="font-weight:700;display:inline-block;margin-top:14px">L'agenda complet →</a>
            </div>
            <div id="entrainement" style={`background:${couleurs.sauge};border-radius:22px;padding:24px`}>
              <h3>Pour s'entraîner</h3>
              {docs.results.length ? (
                <ul style="list-style:none;padding:0;margin:12px 0 0;display:flex;flex-direction:column;gap:10px">
                  {docs.results.map((d) => (
                    <li><a href={`/documents/${d.id}`} style="font-weight:700;color:#2E3350;display:flex;gap:8px;align-items:flex-start"><Icone nom="document" taille={20} />{d.titre}</a>
                      {d.description ? <div style="font-size:14px;padding-left:28px">{d.description}</div> : null}</li>
                  ))}
                </ul>
              ) : <p style="font-size:16px;margin:8px 0 0">Les documents arriveront au fil de l'année.</p>}
            </div>
            <FormAbonnement classes={classes} classe={slug} retour={`/classes/${slug}`} />
          </aside>
        </div>
      </section>
    </>)
  })

  app.get('/documents/:id', async (c) => {
    const d = await c.env.DB.prepare('SELECT d.*, c.nom AS classe_nom, c.couleur FROM documents d LEFT JOIN classes c ON c.slug = d.classe_slug WHERE d.id = ?')
      .bind(Number(c.req.param('id'))).first<Document & { classe_nom: string | null; couleur: string | null }>()
    if (!d) return c.notFound()
    const retour = d.categorie === 'rentree' ? { href: '/infos#documents', label: 'Infos pratiques' } : { href: `/classes/${d.classe_slug}#entrainement`, label: d.classe_nom ?? 'La classe' }
    return page(c, { titre: d.titre, actif: d.categorie === 'rentree' ? 'infos' : 'classes' }, <>
      <section class="section" style="padding-top:20px">
        <div class="wrap" style="max-width:860px">
          <div class="non-imprime" style="font-size:14px;font-weight:700;color:#6B7090;margin-bottom:18px"><a href={retour.href} style="color:#6B7090">{retour.label}</a> › Document</div>
          <article class="boite" style="padding:clamp(22px,4vw,44px)">
            <div style="display:flex;justify-content:space-between;gap:20px;align-items:flex-start;flex-wrap:wrap">
              <div>
                <div class="etiquette" style={`color:${encreDe[d.couleur ?? ''] ?? '#5E4F94'}`}>{d.classe_nom ? `${d.classe_nom} · ` : ''}École Saint-Joseph de Maché</div>
                <h1 style="font-size:clamp(32px,4vw,46px);margin-top:8px">{d.titre}</h1>
                {d.description ? <p class="doux" style="margin-top:8px">{d.description}</p> : null}
              </div>
              <button class="btn petit non-imprime" type="button" onclick="window.print()">Imprimer</button>
            </div>
            <div style="margin-top:20px"><Texte texte={d.contenu} /></div>
          </article>
        </div>
      </section>
    </>)
  })
}
