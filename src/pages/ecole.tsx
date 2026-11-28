import { contenus, toutesClasses } from '../donnees'
import { Crayon, Crayonne, Icone, PileLivres, couleurs } from '../layout'
import { page } from '../rendu'
import type { App } from '../types'
import { ACompleter, Section, Texte } from '../ui'

type Membre = { prenom: string; role: string; couleur: string }

export function routesEcole(app: App) {
  app.get('/ecole', async (c) => {
    const [txt, equipe, classes] = await Promise.all([
      contenus(c.env, 'ecole_presentation', 'ecole_projet', 'ecole_journee', 'ecole_horaires'),
      c.env.DB.prepare('SELECT prenom, role, couleur FROM equipe ORDER BY ordre, id').all<Membre>(),
      toutesClasses(c.env),
    ])
    const enseignants = classes.filter((cl) => cl.enseignant)
    return page(c, { titre: "L'école", actif: 'ecole' }, <>
      <section style="padding:26px 0 40px;background:linear-gradient(#FBF3DA,#FBF7F0)">
        <div class="wrap" style="display:flex;flex-wrap:wrap;align-items:center;gap:30px">
          <div style="flex:1 1 480px">
            <h1>L'école Saint-Joseph</h1>
            <p class="intro">Une école catholique à taille humaine, au cœur de Maché, de la Toute Petite Section au CM2.</p>
          </div>
          <div aria-hidden="true" style="flex:0 1 320px;position:relative;height:190px">
            <PileLivres style="position:absolute;left:0;bottom:0" />
            <Crayon couleur="#9CC2E5" ombre="#83AFD9" mine="#5A88B8" rotation={-14} hauteur={130} style="position:absolute;right:70px;bottom:10px" />
            <Crayonne largeur={64} style="position:absolute;right:0;bottom:0" />
          </div>
        </div>
      </section>

      <Section>
        <div class="deux">
          <div class="principal">
            <h2 style="margin-bottom:16px">{txt.ecole_presentation?.titre ?? 'Présentation'}</h2>
            {txt.ecole_presentation ? <Texte texte={txt.ecole_presentation.texte} /> : <ACompleter />}
          </div>
          <aside>
            <div class="boite" style={`background:${couleurs.sauge};border:0`}>
              <h3>En chiffres</h3>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px">
                <div><div class="titre" style="font-size:34px">6</div><div style="font-size:15px">classes</div></div>
                <div><div class="titre" style="font-size:34px">{classes.reduce((s, cl) => s + (cl.nb_eleves ?? 0), 0) || '—'}</div><div style="font-size:15px">élèves</div></div>
                <div><div class="titre" style="font-size:34px">TPS</div><div style="font-size:15px">dès 2 ans ½</div></div>
                <div><div class="titre" style="font-size:34px">CM2</div><div style="font-size:15px">jusqu'au collège</div></div>
              </div>
            </div>
            <div class="boite"><h3 style="margin-bottom:8px">Nous rendre visite</h3><p class="doux">7 rue du Lac, 85190 Maché<br />02 51 54 23 05</p><a class="btn petit" href="/preinscription#visite">Demander une visite</a></div>
          </aside>
        </div>
      </Section>

      <Section titre={txt.ecole_projet?.titre ?? 'Notre projet éducatif'} fond="#EEF4FA">
        {txt.ecole_projet ? <div style="max-width:820px"><Texte texte={txt.ecole_projet.texte} /></div> : <ACompleter />}
      </Section>

      <Section titre="L'équipe" sousTitre="Celles et ceux qui accompagnent vos enfants">
        {equipe.results.length || enseignants.length ? (
          <div class="grille etroite">
            {enseignants.map((cl) => <CarteMembre prenom={cl.enseignant!} role={`Enseignant(e) ${cl.nom}`} couleur={cl.couleur} />)}
            {equipe.results.map((m) => <CarteMembre prenom={m.prenom} role={m.role} couleur={m.couleur} />)}
          </div>
        ) : <ACompleter />}
      </Section>

      <Section fond={couleurs.creme}>
        <div class="grille">
          <div class="boite">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><Icone nom="horloge" /><h3>{txt.ecole_journee?.titre ?? 'Une journée type'}</h3></div>
            {txt.ecole_journee ? <Texte texte={txt.ecole_journee.texte} /> : <ACompleter />}
          </div>
          <div class="boite" style={`background:${couleurs.beurre};border:0`}>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><Icone nom="calendrier" /><h3>{txt.ecole_horaires?.titre ?? 'Horaires'}</h3></div>
            {txt.ecole_horaires ? <Texte texte={txt.ecole_horaires.texte} /> : <ACompleter />}
            <p style="margin:12px 0 0"><a href="/bilboquet" style="font-weight:700">Garderie et accueil du mercredi : Le Bilboquet →</a></p>
          </div>
        </div>
      </Section>
    </>)
  })
}

const CarteMembre = ({ prenom, role, couleur }: { prenom: string; role: string; couleur: string }) => (
  <div class="boite" style="padding:20px;text-align:center">
    <div style={`width:64px;height:64px;margin:0 auto 10px;border-radius:50%;background:${couleur};display:flex;align-items:center;justify-content:center;font-family:Fraunces,serif;font-size:24px;font-weight:600`}>
      {prenom.replace(/^(Mme|M\.)\s+/, '').charAt(0)}
    </div>
    <div style="font-weight:700">{prenom}</div>
    <div style="font-size:14px;color:#6B7090">{role}</div>
  </div>
)
