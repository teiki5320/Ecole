import { articles, contenus, evenementsAVenir, toutesClasses } from '../donnees'
import { Crayon, Crayonne, Icone, LivreAnime, Marelle, PileLivres, couleurs, iconeClasse } from '../layout'
import { page } from '../rendu'
import type { App } from '../types'
import { BoiteAide, CarteArticle, LigneEvenement, Section, couleurArticle } from '../ui'

export function routesAccueil(app: App) {
  app.get('/', async (c) => {
    const [classes, derniers, prochains, txt] = await Promise.all([
      toutesClasses(c.env), articles(c.env, { limite: 8 }), evenementsAVenir(c.env, 5), contenus(c.env, 'portes_ouvertes', 'accueil_intro'),
    ])
    const po = txt.portes_ouvertes
    return page(c, { titre: 'Accueil', actif: '' }, <>
      <section style="position:relative;padding:44px 0 0;background:linear-gradient(#EEF4FA,#FBF7F0 70%);overflow:hidden">
        <div class="wrap" style="position:relative;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:40px">
          <div style="flex:1 1 460px">
            <div class="pastille">De la Toute Petite Section au CM2</div>
            <h1 style="font-size:clamp(44px,5.6vw,74px);line-height:1.04;margin:22px 0 14px;letter-spacing:-1px">Apprendre, jouer et grandir <em style="color:#C9776A">ensemble</em></h1>
            <svg aria-hidden="true" width="300" height="20" viewBox="0 0 300 20" fill="none" style="display:block;max-width:100%">
              <path d="M4 12 C 60 2, 120 18, 180 9 S 270 6, 296 12" stroke="#F2C36B" stroke-width="6" stroke-linecap="round" stroke-dasharray="520" style="animation:trait 2.6s ease-out infinite alternate" />
            </svg>
            <p class="intro" style="margin:18px 0 30px;max-width:500px">{txt.accueil_intro?.texte ?? "Bienvenue à l'école Saint-Joseph de Maché. Découvrez nos classes, la vie de l'école et toutes les informations utiles aux familles."}</p>
            <div style="display:flex;flex-wrap:wrap;gap:12px">
              <a href="/preinscription" class="btn">Inscrire mon enfant</a>
              <a href="/cantine" class="btn clair">Menus de la cantine</a>
            </div>
          </div>
          <div class="hero-illus" aria-hidden="true">
            <PileLivres style="position:absolute;left:20px;bottom:30px" />
            <LivreAnime style="position:absolute;right:30px;top:30px" />
            <Crayon couleur="#F2C36B" ombre="#E8B24F" mine="#C99A3A" rotation={-18} style="position:absolute;right:110px;bottom:40px" />
            <Crayonne largeur={84} style="position:absolute;right:46px;bottom:20px" />
            <Crayon couleur="#E9A49A" ombre="#DF8E83" mine="#B8665B" rotation={22} hauteur={150} delai="-2s" style="position:absolute;right:10px;bottom:50px" />
          </div>
        </div>
        <Marelle />
      </section>

      {po ? (
        <section style="padding:30px 0 10px">
          <div class="wrap">
            <div style={`background:${couleurs.beurre};border-radius:26px;padding:26px 30px;display:flex;flex-wrap:wrap;align-items:center;gap:22px`}>
              <div style="width:64px;height:64px;border-radius:18px;background:#fff;display:flex;align-items:center;justify-content:center"><Icone nom="calendrier" taille={32} epaisseur={2} /></div>
              <div style="flex:1 1 300px"><div class="titre" style="font-weight:600;font-size:26px">{po.titre}</div><div class="doux" style="font-size:17px;margin-top:4px">{po.texte}</div></div>
              <a href="/preinscription#visite" class="btn">En savoir plus</a>
            </div>
          </div>
        </section>
      ) : null}

      <Section titre="Nos six classes" sousTitre="Les actualités et les photos de chaque classe">
        <div class="grille etroite">
          {classes.map((cl) => (
            <a class="carte" href={`/classes/${cl.slug}`} style={`background:${cl.couleur};padding:24px 18px`}>
              <Icone nom={iconeClasse[cl.slug] ?? 'etoile'} taille={40} />
              <div class="titre" style="font-weight:600;font-size:28px;margin-top:14px">{cl.nom}</div>
              <div style="font-size:15px;color:#5A5F7D">{cl.sous_titre}</div>
            </a>
          ))}
        </div>
      </Section>

      <Section titre="Les dernières nouvelles" fond="#EEF4FA">
        {derniers.length
          ? <div class="grille">{derniers.map((a) => <CarteArticle a={a} couleur={couleurArticle(a, classes)} />)}</div>
          : <p class="doux">Les premières nouvelles arrivent bientôt.</p>}
        <p style="margin:28px 0 0"><a href="/actualites" class="btn clair">Toutes les actualités</a></p>
      </Section>

      <Section titre="Prochains événements" sousTitre="Sorties, fêtes et vacances">
        <div class="deux">
          <div class="principal" style="display:flex;flex-direction:column;gap:12px">
            {prochains.length ? prochains.map((e) => <LigneEvenement e={e} classes={classes} />) : <p class="doux">Aucun événement prévu pour l'instant.</p>}
            <p style="margin:10px 0 0"><a href="/agenda" style="font-weight:700">Voir tout l'agenda →</a></p>
          </div>
          <aside><BoiteAide /></aside>
        </div>
      </Section>

      <section id="contact" class="section" style="padding-top:20px">
        <div class="wrap">
          <div class="grille">
            <div class="boite"><h3 style="margin-bottom:8px">Nous trouver</h3><div class="doux">7 rue du Lac<br />85190 Maché</div>
              <a href="https://www.google.com/maps/search/?api=1&query=7+rue+du+Lac+85190+Mach%C3%A9" target="_blank" rel="noopener" style="font-weight:700;display:inline-block;margin-top:8px">Voir le plan →</a></div>
            <div class="boite"><h3 style="margin-bottom:8px">Nous joindre</h3><div class="doux"><a href="tel:+33251542305">02 51 54 23 05</a><br /><a href="mailto:ec.mache.stjoseph@ddec85.org">ec.mache.stjoseph@ddec85.org</a></div></div>
            <div class="boite" style="display:flex;justify-content:space-between;gap:10px"><div><h3 style="margin-bottom:8px">Autour de l'école</h3>
              <div class="doux"><a href="/cantine">Cantine &amp; menus</a> · <a href="/bilboquet">Le Bilboquet</a> · <a href="/ogec">OGEC</a></div></div><Crayonne largeur={40} /></div>
          </div>
        </div>
      </section>
    </>)
  })
}
