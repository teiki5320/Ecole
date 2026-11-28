import { contenus, toutesClasses } from '../donnees'
import { Bol, Crayon, Crayonne, EnTete, Icone, SousNav, couleurs, liensVie } from '../layout'
import { formulaire, page } from '../rendu'
import type { App, Creneau, Evenement } from '../types'
import { ACompleter, LigneEvenement, Section, Texte, dateJour } from '../ui'

export function routesServices(app: App) {
  // ---------- Cantine ----------
  app.get('/cantine', async (c) => {
    const t = await contenus(c.env, 'cantine_code', 'cantine_allergies', 'cantine_tarifs', 'cantine_infos')
    const code = t.cantine_code?.texte ?? (c.env.CLICETMIAM_CODE && c.env.CLICETMIAM_CODE !== 'A_REMPLIR' ? c.env.CLICETMIAM_CODE : '—')
    return page(c, { titre: 'Cantine', actif: 'cantine' }, <>
      <EnTete titre="La cantine" fond="#FBEDEA" intro="Les menus de la semaine, les informations pratiques et les allergies." illustration={<><Crayonne largeur={60} /><Bol /></>} />
      <section style="padding:0 0 40px">
        <div class="wrap">
          <div class="boite" style="border-radius:26px;padding:30px;display:flex;flex-wrap:wrap;align-items:center;gap:28px">
            <div style={`width:96px;height:96px;flex:0 0 auto;border-radius:26px;background:${couleurs.rose};display:flex;align-items:center;justify-content:center`}><Icone nom="menu" taille={48} /></div>
            <div style="flex:1 1 420px">
              <h2 class="titre" style="font-weight:600;font-size:28px">Les menus sont sur Clic&amp;Miam</h2>
              <p class="doux" style="font-size:17px;margin:8px 0 0">Le restaurateur publie les menus de la semaine sur le site Clic&amp;Miam. Créez votre espace une seule fois avec le code de l'école, puis consultez, imprimez ou téléchargez les menus.</p>
              <div style="display:inline-flex;align-items:center;gap:10px;margin-top:14px;background:#FBF7F0;border:1px dashed #C9B9A5;border-radius:12px;padding:8px 14px;font-size:16px">
                Code établissement : <b style="font-family:Fraunces,serif;font-size:20px">{code}</b>{t.cantine_code ? <span class="gris" style="font-size:13px">(exemple)</span> : null}
              </div>
            </div>
            <a href="https://www.clicetmiam.fr" class="btn" target="_blank" rel="noopener">Voir les menus sur Clic&amp;Miam</a>
          </div>
        </div>
      </section>
      <section style="padding:0 0 60px">
        <div class="wrap grille" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))">
          <div style={`background:${couleurs.lavande};border-radius:22px;padding:24px`}><h3 style="margin-bottom:8px">{t.cantine_allergies?.titre ?? 'Allergies et PAI'}</h3>
            {t.cantine_allergies ? <Texte texte={t.cantine_allergies.texte} /> : <p>Un PAI est mis en place avec la famille et le médecin scolaire. Parlez-en à la cheffe d'établissement.</p>}</div>
          <div style={`background:${couleurs.beurre};border-radius:22px;padding:24px`}><h3 style="margin-bottom:8px">{t.cantine_tarifs?.titre ?? 'Tarifs et inscription'}</h3>
            {t.cantine_tarifs ? <Texte texte={t.cantine_tarifs.texte} /> : <ACompleter />}</div>
          <div style={`background:${couleurs.sauge};border-radius:22px;padding:24px`}><h3 style="margin-bottom:8px">Enfant absent ?</h3>
            <p>Prévenez l'école par WhatsApp au contact « École Saint-Joseph ». Un message suffit : le repas est décompté.</p>
            <p style="margin:0;font-size:15px">Écrivez simplement le prénom de votre enfant et le motif, l'assistant vous demande la classe.</p></div>
        </div>
        {t.cantine_infos ? <div class="wrap" style="margin-top:24px"><div class="boite"><h3 style="margin-bottom:8px">{t.cantine_infos.titre}</h3><Texte texte={t.cantine_infos.texte} /></div></div> : null}
      </section>
    </>)
  })

  // ---------- OGEC ----------
  app.get('/ogec', async (c) => {
    const [t, evs, creneaux, classes] = await Promise.all([
      contenus(c.env, 'ogec_presentation', 'ogec_dons', 'ogec_dons_lien'),
      c.env.DB.prepare("SELECT * FROM evenements WHERE type = 'ogec' AND COALESCE(date_fin, date_debut) >= date('now') ORDER BY date_debut").all<Evenement>(),
      c.env.DB.prepare("SELECT c.*, (SELECT COUNT(*) FROM benevoles b WHERE b.creneau_id = c.id) AS inscrits FROM creneaux c WHERE c.date >= date('now') ORDER BY c.date").all<Creneau>(),
      toutesClasses(c.env),
    ])
    const merci = c.req.query('merci')
    return page(c, { titre: 'OGEC', actif: 'vie' }, <>
      <EnTete titre="L'OGEC" fond="#F1EDF9" intro="L'association des parents bénévoles qui fait vivre l'école : gestion, travaux, fêtes et sorties."
        avant={<SousNav liens={liensVie} actif="/ogec" couleur={couleurs.lavande} />} />
      <Section>
        <div class="deux">
          <div class="principal">
            <h2 style="margin-bottom:16px">{t.ogec_presentation?.titre ?? 'Qui sommes-nous ?'}</h2>
            {t.ogec_presentation ? <Texte texte={t.ogec_presentation.texte} /> : <ACompleter />}
          </div>
          <aside>
            <div class="boite" style={`background:${couleurs.rose};border:0`}>
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><Icone nom="coeur" /><h3>{t.ogec_dons?.titre ?? 'Faire un don'}</h3></div>
              {t.ogec_dons ? <Texte texte={t.ogec_dons.texte} /> : <ACompleter />}
              {t.ogec_dons_lien ? <a class="btn" href={t.ogec_dons_lien.texte} target="_blank" rel="noopener">Faire un don en ligne</a> : null}
            </div>
          </aside>
        </div>
      </Section>
      <Section titre="Nos prochains événements" fond="#F1EDF9" sousTitre="Billetterie en ligne sur HelloAsso">
        <div style="display:flex;flex-direction:column;gap:12px;max-width:780px">
          {evs.results.length ? evs.results.map((e) => <LigneEvenement e={e} classes={classes} />) : <p class="doux">Pas d'événement annoncé pour le moment.</p>}
        </div>
      </Section>
      <Section titre="On a besoin de vous !" id="benevoles" sousTitre="Une heure ou deux, ça change tout">
        {merci ? <p class="ok" style="margin-bottom:20px">Merci ! Votre inscription est enregistrée. L'OGEC vous recontactera.</p> : null}
        {c.req.query('complet') ? <p class="erreur" style="margin-bottom:20px">Désolé, ce créneau est complet.</p> : null}
        <div class="grille">
          {creneaux.results.length ? creneaux.results.map((cr) => {
            const reste = cr.places - (cr.inscrits ?? 0)
            return (
              <form method="post" action="/ogec/benevoles" class="boite" style="display:flex;flex-direction:column;gap:10px">
                <div class="etiquette" style="color:#5E4F94">{dateJour(cr.date)} · {cr.horaire}</div>
                <h3>{cr.titre}</h3>
                <div style={`font-weight:700;font-size:15px;color:${reste > 0 ? '#3F6B4C' : '#A65C50'}`}>{reste > 0 ? `${reste} place${reste > 1 ? 's' : ''} libre${reste > 1 ? 's' : ''} sur ${cr.places}` : 'Complet, merci !'}</div>
                {reste > 0 ? <>
                  <input type="hidden" name="creneau" value={String(cr.id)} />
                  <input class="cache" name="site_web" tabindex={-1} autocomplete="off" />
                  <div><label for={`nom-${cr.id}`}>Votre nom</label><input id={`nom-${cr.id}`} name="nom" required /></div>
                  <div><label for={`contact-${cr.id}`}>Téléphone ou e-mail</label><input id={`contact-${cr.id}`} name="contact" required /></div>
                  <button class="btn petit" type="submit">Je m'inscris</button>
                </> : null}
              </form>
            )
          }) : <p class="doux">Pas de créneau ouvert pour le moment.</p>}
        </div>
      </Section>
    </>)
  })

  app.post('/ogec/benevoles', async (c) => {
    const { lire, robot } = await formulaire(c)
    const id = Number(lire('creneau', 10))
    const nom = lire('nom', 100), contact = lire('contact', 120)
    if (robot || !nom || !contact) return c.redirect('/ogec#benevoles')
    const cr = await c.env.DB.prepare('SELECT places, (SELECT COUNT(*) FROM benevoles WHERE creneau_id = ?) AS inscrits FROM creneaux WHERE id = ?').bind(id, id).first<{ places: number; inscrits: number }>()
    if (!cr) return c.redirect('/ogec#benevoles')
    if (cr.inscrits >= cr.places) return c.redirect('/ogec?complet=1#benevoles')
    await c.env.DB.prepare('INSERT INTO benevoles (creneau_id, nom, contact) VALUES (?, ?, ?)').bind(id, nom, contact).run()
    return c.redirect('/ogec?merci=1#benevoles')
  })

  // ---------- Le Bilboquet (périscolaire) ----------
  app.get('/bilboquet', async (c) => {
    const t = await contenus(c.env, 'bilboquet_presentation', 'bilboquet_horaires', 'bilboquet_tarifs', 'bilboquet_contact')
    return page(c, { titre: 'Le Bilboquet', actif: 'vie' }, <>
      <EnTete titre="Le Bilboquet" fond="#FBF3DA" intro="L'accueil périscolaire : garderie du matin et du soir, mercredis et vacances."
        avant={<SousNav liens={liensVie} actif="/bilboquet" couleur={couleurs.beurre} />}
        illustration={<><Crayon couleur="#A898D6" ombre="#8F7DC7" mine="#5E4F94" rotation={-12} hauteur={120} /><Crayonne largeur={60} /></>} />
      <Section>
        <div class="deux">
          <div class="principal">
            <h2 style="margin-bottom:16px">{t.bilboquet_presentation?.titre ?? 'Présentation'}</h2>
            {t.bilboquet_presentation ? <Texte texte={t.bilboquet_presentation.texte} /> : <ACompleter />}
            {t.bilboquet_tarifs ? <div class="boite" style="margin-top:20px"><h3 style="margin-bottom:8px">{t.bilboquet_tarifs.titre}</h3><Texte texte={t.bilboquet_tarifs.texte} /></div> : null}
          </div>
          <aside>
            <div class="boite" style={`background:${couleurs.beurre};border:0`}>
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><Icone nom="horloge" /><h3>{t.bilboquet_horaires?.titre ?? 'Horaires'}</h3></div>
              {t.bilboquet_horaires ? <Texte texte={t.bilboquet_horaires.texte} /> : <ACompleter />}
            </div>
            <div class="boite">
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><Icone nom="telephone" /><h3>{t.bilboquet_contact?.titre ?? 'Contact'}</h3></div>
              {t.bilboquet_contact ? <Texte texte={t.bilboquet_contact.texte} /> : <ACompleter />}
            </div>
          </aside>
        </div>
      </Section>
    </>)
  })
}
