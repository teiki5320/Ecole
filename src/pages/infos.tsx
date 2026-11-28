import { chercherFaq, contenus, toutesClasses } from '../donnees'
import { Crayonne, EnTete, Icone, PileLivres, SousNav, couleurs, liensInfos } from '../layout'
import { formulaire, page } from '../rendu'
import type { App, Document, Faq } from '../types'
import { ACompleter, BoiteAide, Section, Texte } from '../ui'

const carteMaps = 'https://www.google.com/maps/search/?api=1&query=7+rue+du+Lac+85190+Mach%C3%A9'

export function routesInfos(app: App) {
  app.get('/infos', async (c) => {
    const [docs, faq, t] = await Promise.all([
      c.env.DB.prepare("SELECT id, titre, description FROM documents WHERE categorie = 'rentree' ORDER BY ordre, id").all<Document>(),
      c.env.DB.prepare('SELECT * FROM faq ORDER BY ordre, id').all<Faq>(),
      contenus(c.env, 'infos_inscriptions'),
    ])
    return page(c, { titre: 'Infos pratiques', actif: 'infos' }, <>
      <EnTete titre="Infos pratiques" fond="#F1EDF9" intro="Documents de rentrée, questions fréquentes et inscriptions."
        avant={<SousNav liens={liensInfos} actif="/infos" couleur={couleurs.lavande} />} />
      <Section id="documents" titre="Documents de rentrée">
        {docs.results.length ? (
          <div class="grille">
            {docs.results.map((d) => (
              <a class="carte boite" href={`/documents/${d.id}`} style="display:flex;gap:14px;align-items:flex-start">
                <span style={`width:48px;height:48px;flex:0 0 auto;border-radius:14px;background:${couleurs.lavande};display:flex;align-items:center;justify-content:center`}><Icone nom="document" /></span>
                <span><span class="titre" style="display:block;font-weight:600;font-size:21px">{d.titre}</span><span class="gris" style="font-size:15px">{d.description}</span></span>
              </a>
            ))}
          </div>
        ) : <ACompleter />}
      </Section>
      <Section id="faq" titre="Questions fréquentes" fond="#F1EDF9">
        <div class="deux">
          <div class="principal" style="display:flex;flex-direction:column;gap:10px">
            {faq.results.length ? faq.results.map((f) => (
              <details class="boite" style="padding:16px 20px">
                <summary style="cursor:pointer;font-weight:700;font-size:17px">{f.question}</summary>
                <p style="margin:10px 0 0" class="doux">{f.reponse}</p>
              </details>
            )) : <ACompleter />}
          </div>
          <aside><BoiteAide compact /></aside>
        </div>
      </Section>
      <Section id="inscriptions" titre="Inscriptions">
        <div class="deux">
          <div class="principal">{t.infos_inscriptions ? <Texte texte={t.infos_inscriptions.texte} /> : <p>Pour inscrire votre enfant, contactez la cheffe d'établissement au 02 51 54 23 05.</p>}</div>
          <aside><div class="boite" style={`background:${couleurs.beurre};border:0`}><h3 style="margin-bottom:8px">Pré-inscription en ligne</h3><p>Quelques minutes suffisent. Nous vous rappelons pour fixer une visite.</p><a class="btn" href="/preinscription">Pré-inscrire mon enfant</a></div></aside>
        </div>
      </Section>
    </>)
  })

  // ---------- Aide « Pose ta question » ----------
  app.get('/api/aide', async (c) => {
    const res = await chercherFaq(c.env, (c.req.query('q') ?? '').slice(0, 200))
    return c.json(res.map(({ question, reponse }) => ({ question, reponse })))
  })

  app.get('/aide', async (c) => {
    const q = (c.req.query('q') ?? '').slice(0, 200)
    const res = q ? await chercherFaq(c.env, q) : []
    return page(c, { titre: 'Pose ta question', actif: 'infos' }, <>
      <EnTete titre="Pose ta question" fond="#F1EDF9" intro="Une question sur les horaires, la garderie, la cantine, les inscriptions ou les absences ? Écrivez-la, la réponse s'affiche tout de suite."
        avant={<SousNav liens={liensInfos} actif="/aide" couleur={couleurs.lavande} />} />
      <Section>
        <div style="max-width:760px">
          <BoiteAide titre="Votre question" />
          {q ? (
            <div style="margin-top:24px" class="non-js">
              <h2 style="font-size:26px;margin-bottom:12px">Réponses pour « {q} »</h2>
              {res.length ? res.map((f) => <div class="boite" style="margin-bottom:10px"><div style="font-weight:700">{f.question}</div><div class="doux">{f.reponse}</div></div>)
                : <p class="note">Je n'ai pas trouvé de réponse. Appelez l'école au 02 51 54 23 05 ou écrivez-nous depuis la page <a href="/contact">Contact</a>.</p>}
            </div>
          ) : null}
          <p style="margin-top:24px"><a href="/infos#faq" style="font-weight:700">Voir toutes les questions fréquentes →</a></p>
        </div>
      </Section>
    </>)
  })

  // ---------- Pré-inscription ----------
  app.get('/preinscription', async (c) => {
    const classes = await toutesClasses(c.env)
    return page(c, { titre: 'Pré-inscription', actif: 'infos' }, <>
      <EnTete titre="Pré-inscrire mon enfant" fond="#FBF3DA" intro="Remplissez ce formulaire : la cheffe d'établissement vous rappelle pour échanger et, si vous le souhaitez, organiser une visite de l'école."
        avant={<SousNav liens={liensInfos} actif="/preinscription" couleur={couleurs.beurre} />} />
      <Section>
        <form method="post" action="/preinscription" class="boite" style="max-width:820px;padding:clamp(20px,4vw,36px)">
          <input class="cache" name="site_web" tabindex={-1} autocomplete="off" />
          <h2 style="font-size:28px;margin-bottom:16px">L'enfant</h2>
          <div class="champs">
            <div class="champ"><label for="p-prenom">Prénom *</label><input id="p-prenom" name="enfant_prenom" required autocomplete="off" /></div>
            <div class="champ"><label for="p-nom">Nom *</label><input id="p-nom" name="enfant_nom" required autocomplete="off" /></div>
            <div class="champ"><label for="p-naiss">Date de naissance</label><input id="p-naiss" name="date_naissance" type="date" /></div>
            <div class="champ"><label for="p-classe">Classe souhaitée</label>
              <select id="p-classe" name="classe_souhaitee"><option value="TPS">Toute Petite Section</option>{classes.map((cl) => <option value={cl.nom}>{cl.nom}</option>)}<option value="Je ne sais pas">Je ne sais pas</option></select></div>
            <div class="champ"><label for="p-rentree">Pour quand ?</label>
              <select id="p-rentree" name="rentree"><option>En cours d'année</option><option selected>Septembre 2027</option><option>Septembre 2028</option></select></div>
          </div>
          <h2 style="font-size:28px;margin:10px 0 16px">Les parents</h2>
          <div class="champs">
            <div class="champ"><label for="p-parent">Nom et prénom *</label><input id="p-parent" name="parent_nom" required autocomplete="name" /></div>
            <div class="champ"><label for="p-tel">Téléphone *</label><input id="p-tel" name="telephone" type="tel" required autocomplete="tel" /></div>
            <div class="champ"><label for="p-mail">E-mail</label><input id="p-mail" name="email" type="email" autocomplete="email" /></div>
          </div>
          <div class="champ" id="visite"><label style="display:flex;gap:10px;align-items:center;font-weight:700"><input type="checkbox" name="visite" value="1" checked /> Je souhaite visiter l'école</label></div>
          <div class="champ"><label for="p-msg">Un message ? (frère ou sœur déjà à l'école, besoins particuliers…)</label><textarea id="p-msg" name="message" /></div>
          <p class="gris" style="font-size:14px">Ces informations servent uniquement à vous recontacter. Voir la <a href="/confidentialite">politique de confidentialité</a>.</p>
          <button class="btn" type="submit">Envoyer ma demande</button>
        </form>
      </Section>
    </>)
  })

  app.post('/preinscription', async (c) => {
    const { lire, robot } = await formulaire(c)
    const v = {
      prenom: lire('enfant_prenom', 80), nom: lire('enfant_nom', 80), naissance: lire('date_naissance', 10), classe: lire('classe_souhaitee', 40),
      rentree: lire('rentree', 40), parent: lire('parent_nom', 120), tel: lire('telephone', 30), mail: lire('email', 120), visite: lire('visite', 1) === '1' ? 1 : 0, msg: lire('message', 2000),
    }
    const complet = v.prenom && v.nom && v.parent && v.tel
    if (!robot && complet) {
      await c.env.DB.prepare('INSERT INTO preinscriptions (enfant_prenom, enfant_nom, date_naissance, classe_souhaitee, rentree, parent_nom, telephone, email, visite, message) VALUES (?,?,?,?,?,?,?,?,?,?)')
        .bind(v.prenom, v.nom, v.naissance || null, v.classe, v.rentree, v.parent, v.tel, v.mail || null, v.visite, v.msg || null).run()
    }
    return page(c, { titre: 'Pré-inscription', actif: 'infos' }, (
      <Section>
        <div style="max-width:700px;display:flex;gap:24px;align-items:flex-end;flex-wrap:wrap">
          <div style="flex:1 1 400px">
            {complet ? <>
              <h1 style="font-size:44px;margin-bottom:16px">Merci !</h1>
              <p class="ok">La demande de pré-inscription de {v.prenom} est bien enregistrée.</p>
              <p style="margin-top:16px" class="doux">La cheffe d'établissement vous rappelle dans les prochains jours{v.visite ? ' pour convenir d\'une visite' : ''}. Pour toute question : 02 51 54 23 05.</p>
            </> : <p class="erreur">Il manque des informations (prénom, nom, parent et téléphone). <a href="/preinscription">Recommencer</a></p>}
            <p style="margin-top:20px"><a class="btn" href="/">Retour à l'accueil</a></p>
          </div>
          <Crayonne largeur={70} />
        </div>
      </Section>
    ))
  })

  // ---------- Contact ----------
  app.get('/contact', async (c) => {
    const envoye = c.req.query('envoye')
    return page(c, { titre: 'Contact', actif: 'contact' }, <>
      <EnTete titre="Nous contacter" fond="#EEF4FA" intro="Une question, une demande de rendez-vous ? Appelez-nous ou laissez un message."
        avant={<SousNav liens={liensInfos} actif="/contact" couleur={couleurs.bleu} />} />
      <Section>
        <div class="deux">
          <div class="principal">
            {envoye ? <p class="ok" style="margin-bottom:20px">Merci, votre message est bien envoyé. Nous vous répondons rapidement.</p> : null}
            <form method="post" action="/contact" class="boite" style="padding:clamp(20px,4vw,32px)">
              <input class="cache" name="site_web" tabindex={-1} autocomplete="off" />
              <div class="champs">
                <div class="champ"><label for="c-nom">Votre nom *</label><input id="c-nom" name="nom" required autocomplete="name" /></div>
                <div class="champ"><label for="c-contact">Téléphone ou e-mail *</label><input id="c-contact" name="contact" required /></div>
              </div>
              <div class="champ"><label for="c-sujet">Sujet</label>
                <select id="c-sujet" name="sujet"><option>Question générale</option><option>Inscription</option><option>Cantine</option><option>Le Bilboquet</option><option>OGEC</option><option>Autre</option></select></div>
              <div class="champ"><label for="c-msg">Message *</label><textarea id="c-msg" name="message" required /></div>
              <button class="btn" type="submit">Envoyer</button>
              <p class="gris" style="font-size:14px;margin:12px 0 0">Pour signaler une absence, le plus simple est d'écrire sur WhatsApp au contact « École Saint-Joseph ».</p>
            </form>
          </div>
          <aside>
            <div class="boite"><div style="display:flex;gap:10px;align-items:center;margin-bottom:6px"><Icone nom="epingle" /><h3>Adresse</h3></div>
              <p class="doux">École Saint-Joseph<br />7 rue du Lac<br />85190 Maché</p>
              <a class="btn petit" href={carteMaps} target="_blank" rel="noopener">Ouvrir le plan</a></div>
            <div class="boite"><div style="display:flex;gap:10px;align-items:center;margin-bottom:6px"><Icone nom="telephone" /><h3>Téléphone</h3></div>
              <p style="margin:0"><a href="tel:+33251542305" style="font-weight:700;font-size:20px">02 51 54 23 05</a></p></div>
            <div class="boite"><div style="display:flex;gap:10px;align-items:center;margin-bottom:6px"><Icone nom="lettre" /><h3>E-mail</h3></div>
              <p style="margin:0;word-break:break-word"><a href="mailto:ec.mache.stjoseph@ddec85.org">ec.mache.stjoseph@ddec85.org</a></p></div>
            <a href={carteMaps} target="_blank" rel="noopener" aria-label="Voir l'école sur Google Maps" class="carte" style={`background:${couleurs.sauge};height:170px;position:relative;overflow:hidden`}>
              <svg aria-hidden="true" viewBox="0 0 300 170" width="100%" height="170" preserveAspectRatio="xMidYMid slice">
                <path d="M0 120 C80 100 120 150 300 110" stroke="#fff" stroke-width="14" fill="none" /><path d="M150 0 V170" stroke="#fff" stroke-width="10" />
                <ellipse cx="240" cy="40" rx="50" ry="26" fill="#9ED9F5" /><text x="215" y="45" font-size="12" font-family="Nunito" font-weight="700" fill="#3D5F8A">le lac</text>
                <g transform="translate(150 92)"><path d="M0 0 c-14 -18 -18 -26 -18 -34 a18 18 0 0 1 36 0 c0 8 -4 16 -18 34z" fill="#C9776A" /><circle cy="-34" r="7" fill="#fff" /></g>
              </svg>
            </a>
          </aside>
        </div>
      </Section>
    </>)
  })

  app.post('/contact', async (c) => {
    const { lire, robot } = await formulaire(c)
    const nom = lire('nom', 120), contact = lire('contact', 120), message = lire('message', 4000)
    if (!robot && nom && contact && message) {
      await c.env.DB.prepare('INSERT INTO messages (nom, contact, sujet, message) VALUES (?, ?, ?, ?)').bind(nom, contact, lire('sujet', 60), message).run()
    }
    return c.redirect('/contact?envoye=1')
  })

  // ---------- Pages légales ----------
  for (const [chemin, cle, titre] of [['/mentions-legales', 'mentions_legales', 'Mentions légales'], ['/confidentialite', 'confidentialite', 'Politique de confidentialité']] as const) {
    app.get(chemin, async (c) => {
      const t = (await contenus(c.env, cle))[cle]
      return page(c, { titre }, <>
        <EnTete titre={titre} fond="#F7F3EC" illustration={<PileLivres style="transform:scale(.6);transform-origin:right bottom;margin:-40px -30px 0 0" />} />
        <Section><div style="max-width:820px">{t ? <Texte texte={t.texte} /> : <ACompleter />}</div></Section>
      </>)
    })
  }
}
