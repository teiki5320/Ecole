import { Crayonne, couleurs } from './layout'
import type { Article, Classe, Evenement } from './types'

const moisCourts = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
export const dateCourte = (iso: string) => {
  const [, m, j] = iso.slice(0, 10).split('-').map(Number)
  return `${j} ${moisCourts[m - 1]}`
}

const couleurType: Record<Evenement['type'], string> = {
  classe: couleurs.bleu, ecole: couleurs.rose, ogec: couleurs.lavande, vacances: couleurs.beurre,
}

const CarteArticle = ({ a }: { a: Article }) => (
  <a class="carte" href={`/articles/${a.id}`} style="background:#fff;overflow:hidden">
    {a.photo
      ? <img src={`/photos/${a.photo}`} alt="" style="width:100%;height:150px;object-fit:cover;display:block" loading="lazy" />
      : <div style={`height:150px;background:${couleurs.sauge}`} />}
    <div style="padding:16px 20px 20px">
      <div style="font-size:13px;font-weight:700;color:#A65C50">{dateCourte(a.cree_le)}{a.classe_nom ? ` · ${a.classe_nom}` : ''}</div>
      <h3 style="font-size:21px;font-weight:600;margin-top:6px">{a.titre}</h3>
      {a.visibilite === 'familles' ? <div style="font-size:14px;font-weight:700;color:#3F6B4C;margin-top:6px">Album réservé aux familles</div> : null}
    </div>
  </a>
)

export const Accueil = ({ classes, articles }: { classes: Classe[]; articles: Article[] }) => (
  <>
    <section style="background:linear-gradient(#EEF4FA,#FBF7F0 70%);padding:40px 0 30px">
      <div class="wrap" style="display:flex;flex-wrap:wrap;align-items:center;gap:40px">
        <div style="flex:1 1 440px">
          <h1 style="font-size:clamp(40px,5.6vw,72px)">Apprendre, jouer et grandir <em style="color:#C9776A">ensemble</em></h1>
          <p style={`color:${couleurs.doux};font-size:19px;max-width:500px;margin:18px 0 28px`}>Bienvenue à l'école Saint-Joseph de Maché, de la Toute Petite Section au CM2.</p>
          <p style="display:flex;flex-wrap:wrap;gap:12px;margin:0">
            <a href="/infos#inscriptions" style={`padding:16px 26px;border-radius:16px;background:${couleurs.encre};color:#fff;font-weight:700;text-decoration:none`}>Inscrire mon enfant</a>
            <a href="/cantine" style={`padding:16px 26px;border-radius:16px;background:#fff;color:${couleurs.encre};font-weight:700;text-decoration:none;border:1.5px solid #D8D0C4`}>Menus de la cantine</a>
          </p>
        </div>
        <div style="flex:0 1 200px;display:flex;justify-content:center"><Crayonne largeur={110} /></div>
      </div>
    </section>
    <section class="wrap" style="padding-top:40px">
      <h2 style="font-size:44px;margin-bottom:28px">Nos six classes</h2>
      <div class="grille" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr))">
        {classes.map((c) => (
          <a class="carte" href={`/classes/${c.slug}`} style={`background:${c.couleur};padding:24px 18px`}>
            <div style="font-family:Fraunces,serif;font-weight:600;font-size:28px">{c.nom}</div>
            <div style="font-size:15px;color:#5A5F7D">{c.sous_titre}</div>
          </a>
        ))}
      </div>
    </section>
    <section class="wrap" style="padding-top:60px">
      <h2 style="font-size:44px;margin-bottom:28px">Les dernières nouvelles</h2>
      {articles.length
        ? <div class="grille">{articles.map((a) => <CarteArticle a={a} />)}</div>
        : <p style={`color:${couleurs.doux}`}>Les premières nouvelles arrivent bientôt.</p>}
    </section>
  </>
)

export const PageClasse = ({ classe, classes, articles, evenements }: { classe: Classe; classes: Classe[]; articles: Article[]; evenements: Evenement[] }) => (
  <section class="wrap">
    <nav style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 24px" aria-label="Classes">
      {classes.map((c) => (
        <a href={`/classes/${c.slug}`} aria-current={c.slug === classe.slug ? 'page' : undefined}
          style={`padding:8px 14px;border-radius:999px;font-weight:700;font-size:14px;text-decoration:none;color:${couleurs.encre};${c.slug === classe.slug ? `background:${c.couleur}` : 'background:#fff;border:1px solid #E6DED2'}`}>{c.nom}</a>
      ))}
    </nav>
    <h1 style="font-size:clamp(40px,5vw,64px)">La classe des {classe.nom}</h1>
    <p style={`color:${couleurs.doux};font-size:19px;margin:10px 0 34px`}>{classe.sous_titre}</p>
    <div style="display:flex;flex-wrap:wrap;gap:30px">
      <div style="flex:999 1 520px;min-width:0">
        <h2 style="font-size:32px;margin-bottom:20px">Les nouvelles de la classe</h2>
        {articles.length ? <div class="grille">{articles.map((a) => <CarteArticle a={a} />)}</div> : <p>Pas encore de nouvelles.</p>}
      </div>
      <aside style="flex:1 1 280px">
        <div style="background:#fff;border:1px solid #E6DED2;border-radius:22px;padding:22px">
          <h3 style="font-size:22px;font-weight:600;margin-bottom:12px">À venir</h3>
          {evenements.length ? evenements.map((e) => (
            <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">
              <span style={`min-width:64px;text-align:center;background:${couleurType[e.type]};border-radius:12px;padding:6px;font-weight:700;font-size:14px`}>{dateCourte(e.date_debut)}</span>{e.titre}
            </div>
          )) : <p style="margin:0">Rien de prévu pour l'instant.</p>}
        </div>
      </aside>
    </div>
  </section>
)

export const PageCantine = ({ code }: { code: string }) => (
  <section class="wrap">
    <div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:20px;justify-content:space-between">
      <div><h1 style="font-size:clamp(40px,5vw,64px)">La cantine</h1>
        <p style={`color:${couleurs.doux};font-size:19px`}>Les menus, les informations pratiques et les allergies.</p></div>
      <Crayonne largeur={60} />
    </div>
    <div style="background:#fff;border:1px solid #E6DED2;border-radius:26px;padding:30px;margin-top:24px;display:flex;flex-wrap:wrap;gap:24px;align-items:center">
      <div style="flex:1 1 380px">
        <h2 style="font-size:28px;font-weight:600">Les menus sont sur Clic&amp;Miam</h2>
        <p style={`color:${couleurs.doux}`}>Créez votre espace une seule fois avec le code de l'école, puis consultez, imprimez ou téléchargez les menus.</p>
        <p style="display:inline-block;background:#FBF7F0;border:1px dashed #C9B9A5;border-radius:12px;padding:8px 14px;margin:0">Code établissement : <strong>{code}</strong></p>
      </div>
      <a href="https://www.clicetmiam.fr" style={`padding:16px 26px;border-radius:16px;background:${couleurs.encre};color:#fff;font-weight:700;text-decoration:none`}>Voir les menus sur Clic&amp;Miam</a>
    </div>
    <div class="grille" style="margin-top:20px">
      <div style={`background:${couleurs.lavande};border-radius:22px;padding:24px`}><h3 style="font-size:22px;font-weight:600">Allergies</h3><p style="margin-bottom:0">Un PAI est mis en place avec la famille et le médecin scolaire.</p></div>
      <div style={`background:${couleurs.sauge};border-radius:22px;padding:24px`}><h3 style="font-size:22px;font-weight:600">Enfant absent ?</h3><p style="margin-bottom:0">Prévenez l'école par WhatsApp au contact « École Saint-Joseph ».</p></div>
    </div>
  </section>
)

export const PageAgenda = ({ evenements }: { evenements: Evenement[] }) => (
  <section class="wrap">
    <div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:20px;justify-content:space-between">
      <div><h1 style="font-size:clamp(40px,5vw,64px)">L'agenda de l'école</h1>
        <p style={`color:${couleurs.doux};font-size:19px`}>Sorties, fêtes, réunions et vacances, au même endroit.</p></div>
      <a href="/agenda.ics" style={`padding:14px 22px;border-radius:16px;background:${couleurs.encre};color:#fff;font-weight:700;text-decoration:none`}>Ajouter à mon téléphone</a>
    </div>
    <div style="margin-top:28px;display:flex;flex-direction:column;gap:12px;max-width:760px">
      {evenements.length ? evenements.map((e) => (
        <div style={`background:#fff;border-radius:20px;padding:18px;display:flex;gap:16px;align-items:center;border-left:6px solid ${couleurType[e.type]}`}>
          <strong style="min-width:70px">{dateCourte(e.date_debut)}</strong>
          <div style="flex:1"><div style="font-weight:700">{e.titre}</div>{e.lieu ? <div style="font-size:14px;color:#6B7090">{e.lieu}</div> : null}</div>
          {e.lien ? <a href={e.lien} style="font-weight:700">Billets</a> : null}
        </div>
      )) : <p>Aucun événement à venir.</p>}
    </div>
  </section>
)
