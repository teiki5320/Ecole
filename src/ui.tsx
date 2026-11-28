import { raw } from 'hono/html'
import type { Child } from 'hono/jsx'
import { Icone, couleurs, encreDe } from './layout'
import type { Article, Classe, Evenement } from './types'

// ---------- Dates en français ----------

export const moisCourts = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
export const moisLongs = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
export const joursLongs = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']

const parties = (iso: string) => iso.slice(0, 10).split('-').map(Number)
export const dateCourte = (iso: string) => { const [, m, j] = parties(iso); return `${j} ${moisCourts[m - 1]}` }
export const dateLongue = (iso: string) => { const [a, m, j] = parties(iso); return `${j} ${moisLongs[m - 1]} ${a}` }
export const dateJour = (iso: string) => {
  const [a, m, j] = parties(iso)
  return `${joursLongs[new Date(Date.UTC(a, m - 1, j)).getUTCDay()]} ${j} ${moisLongs[m - 1]}`
}
export const periode = (e: { date_debut: string; date_fin: string | null }) =>
  e.date_fin && e.date_fin !== e.date_debut ? `du ${dateCourte(e.date_debut)} au ${dateCourte(e.date_fin)}` : dateJour(e.date_debut)

export const couleurType: Record<Evenement['type'], string> = {
  classe: couleurs.bleu, ecole: couleurs.rose, ogec: couleurs.lavande, vacances: couleurs.beurre,
}
export const nomType: Record<Evenement['type'], string> = { classe: 'Classes', ecole: "Toute l'école", ogec: 'OGEC', vacances: 'Vacances' }

export const DateBadge = ({ iso, fond }: { iso: string; fond: string }) => {
  const [, m, j] = parties(iso)
  return <div class="date" style={`background:${fond}`}><b>{j}</b><br /><span>{moisCourts[m - 1]}</span></div>
}

// ---------- Mise en forme simple des textes (## titre, - liste, paragraphes) ----------

export const Texte = ({ texte }: { texte: string }) => {
  const blocs = texte.replace(/\r/g, '').split(/\n\s*\n/)
  return (
    <div class="texte">
      {blocs.map((b) => {
        const lignes = b.split('\n').filter((l) => l.trim())
        if (!lignes.length) return null
        if (lignes[0].startsWith('## ')) {
          const reste = lignes.slice(1).join('\n')
          return <>{<h2>{lignes[0].slice(3)}</h2>}{reste ? <Texte texte={reste} /> : null}</>
        }
        if (lignes.every((l) => l.trim().startsWith('- '))) return <ul>{lignes.map((l) => <li>{l.trim().slice(2)}</li>)}</ul>
        return <p>{lignes.map((l, i) => <>{i ? <br /> : null}{l}</>)}</p>
      })}
    </div>
  )
}

export const ACompleter = () => <p class="gris" style="font-style:italic">Ce contenu sera complété par l'école.</p>

// ---------- Cartes d'articles ----------

const etiquette = (a: Article, avecClasse: boolean) =>
  `${dateCourte(a.cree_le)}${avecClasse ? ` · ${a.classe_nom ?? "Toute l'école"}` : ''}${a.nb_photos ? ` · ${a.nb_photos} photo${a.nb_photos > 1 ? 's' : ''}` : ''}`

export const Vignette = ({ a, hauteur = 150, couleur }: { a: Article; hauteur?: number; couleur: string }) =>
  a.photo
    ? <img src={`/photos/${a.photo}`} alt="" loading="lazy" style={`width:100%;height:${hauteur}px;object-fit:cover;display:block`} />
    : (
      <div style={`height:${hauteur}px;background:linear-gradient(${couleur} 58%, ${couleurs.sauge} 58%);display:flex;align-items:center;justify-content:center`}>
        {a.visibilite === 'familles' && a.nb_photos ? <span style="background:#fff;border-radius:50%;width:54px;height:54px;display:flex;align-items:center;justify-content:center"><Icone nom="cadenas" taille={26} /></span> : null}
      </div>
    )

export const BadgeFamilles = () => (
  <div style="display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-size:14px;font-weight:700;color:#3F6B4C">
    <Icone nom="cadenas" taille={16} couleur="#3F6B4C" epaisseur={2.4} />Album réservé aux familles
  </div>
)

export const CarteArticle = ({ a, couleur, avecClasse = true }: { a: Article; couleur: string; avecClasse?: boolean }) => (
  <a class="carte" href={`/articles/${a.id}`} style="background:#fff;overflow:hidden">
    <Vignette a={a} couleur={couleur} />
    <div style="padding:16px 20px 20px">
      <div class="etiquette" style={`color:${encreDe[couleur] ?? '#A65C50'}`}>{etiquette(a, avecClasse)}</div>
      <h3 style="font-size:21px;margin-top:6px">{a.titre}</h3>
      {a.visibilite === 'familles' ? <BadgeFamilles /> : null}
    </div>
  </a>
)

export const GrandeCarte = ({ a, couleur, avecClasse = false }: { a: Article; couleur: string; avecClasse?: boolean }) => (
  <a class="carte" href={`/articles/${a.id}`} style="background:#fff;overflow:hidden;display:flex;flex-wrap:wrap;border-radius:24px">
    <div style="flex:1 1 260px;min-height:200px;overflow:hidden">
      {a.photo
        ? <img src={`/photos/${a.photo}`} alt="" style="width:100%;height:100%;min-height:200px;object-fit:cover;display:block" />
        : <Vignette a={a} couleur={couleur} hauteur={220} />}
    </div>
    <div style="flex:1 1 280px;padding:24px 26px">
      <div class="etiquette" style={`color:${encreDe[couleur] ?? '#3D5F8A'}`}>{etiquette(a, avecClasse)}</div>
      <div class="titre" style="font-weight:600;font-size:26px;margin:6px 0 8px">{a.titre}</div>
      <div class="doux" style="font-size:16px;line-height:1.55">{a.texte.length > 180 ? a.texte.slice(0, 177) + '…' : a.texte}</div>
      {a.visibilite === 'familles' ? <BadgeFamilles /> : null}
    </div>
  </a>
)

export const couleurArticle = (a: Article, classes: Classe[]) => classes.find((c) => c.slug === a.classe_slug)?.couleur ?? couleurs.sauge

// ---------- Ligne d'événement ----------

export const LigneEvenement = ({ e, classes }: { e: Evenement; classes: Classe[] }) => {
  const classe = classes.find((c) => c.slug === e.classe_slug)
  const detail = [e.type === 'classe' ? classe?.nom : nomType[e.type], e.date_fin && e.date_fin !== e.date_debut ? `jusqu'au ${dateCourte(e.date_fin)}` : e.horaire, e.lieu].filter(Boolean).join(' · ')
  const [, m, j] = parties(e.date_debut)
  return (
    <div style={`background:#fff;border-radius:20px;padding:16px 18px;display:flex;gap:14px;align-items:center;border-left:6px solid ${couleurType[e.type]}`}>
      <div style="text-align:center;line-height:1.1;width:46px;flex:0 0 auto"><b style="font-size:22px">{j}</b><br /><span style="font-size:12px;font-weight:700;text-transform:uppercase">{moisCourts[m - 1]}</span></div>
      <div style="flex:1 1 auto;min-width:0"><div style="font-weight:700;font-size:17px">{e.titre}</div><div style="font-size:14px;color:#6B7090">{detail}</div></div>
      {e.lien ? <a href={e.lien} style="font-size:14px;font-weight:700;color:#5E4F94" rel="noopener" target="_blank">Billets</a> : null}
    </div>
  )
}

// ---------- Aide « Pose ta question » ----------

export const BoiteAide = ({ titre = 'Pose ta question', compact = false }: { titre?: string; compact?: boolean }) => (
  <div class="boite non-imprime" style={`background:${couleurs.lavande};border:0;${compact ? '' : 'padding:28px'}`}>
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
      <span style="width:46px;height:46px;border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto"><Icone nom="question" /></span>
      <div><div class="titre" style="font-weight:600;font-size:22px">{titre}</div><div style="font-size:15px">Horaires, garderie, cantine, inscriptions, absences…</div></div>
    </div>
    <form action="/aide" method="get" data-aide="" style="display:flex;gap:8px;flex-wrap:wrap">
      <label for="q-aide" class="cache">Votre question</label>
      <input id="q-aide" name="q" placeholder="Ex. : à quelle heure ouvre la garderie ?" autocomplete="off" style="flex:1 1 240px" />
      <button class="btn" type="submit">Chercher</button>
    </form>
    <div data-reponses="" aria-live="polite" style="margin-top:12px" />
    <script>{raw(scriptAide)}</script>
  </div>
)

const scriptAide = `(()=>{const s=document.currentScript,b=s.parentElement,f=b.querySelector('[data-aide]'),r=b.querySelector('[data-reponses]');
f.addEventListener('submit',async e=>{e.preventDefault();const q=f.q.value.trim();if(!q)return;r.textContent='Je cherche…';
try{const d=await (await fetch('/api/aide?q='+encodeURIComponent(q))).json();r.innerHTML='';
if(!d.length){r.innerHTML='<div style="background:#fff;border-radius:14px;padding:14px 16px">Je n\\'ai pas trouvé de réponse. Appelez l\\'école au 02 51 54 23 05 ou écrivez-nous depuis la page <a href="/contact">Contact</a>.</div>';return}
for(const x of d){const el=document.createElement('div');el.style.cssText='background:#fff;border-radius:14px;padding:14px 16px;margin-bottom:8px';
const t=document.createElement('div');t.style.fontWeight='700';t.textContent=x.question;const p=document.createElement('div');p.textContent=x.reponse;el.append(t,p);r.append(el)}}
catch(_){f.submit()}})})()`

// ---------- Abonnement aux nouvelles ----------

export const FormAbonnement = ({ classes, classe, retour }: { classes: Classe[]; classe?: string | null; retour: string }) => (
  <form method="post" action="/abonnement" class="boite non-imprime" style={`background:${couleurs.bleu};border:0`}>
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><Icone nom="cloche" /><div class="titre" style="font-weight:600;font-size:22px">Recevoir les nouvelles de ma classe</div></div>
    <p style="font-size:15px">Un petit message à chaque nouvel article. Désinscription à tout moment.</p>
    <input type="hidden" name="retour" value={retour} />
    <input class="cache" name="site_web" tabindex={-1} autocomplete="off" />
    <div class="champ"><label for="ab-classe">Classe</label>
      <select id="ab-classe" name="classe">
        <option value="">Toute l'école</option>
        {classes.map((c) => <option value={c.slug} selected={c.slug === classe}>{c.nom}</option>)}
      </select></div>
    <div class="champ"><label for="ab-canal">Par</label>
      <select id="ab-canal" name="canal"><option value="whatsapp">WhatsApp</option><option value="email">E-mail</option></select></div>
    <div class="champ"><label for="ab-contact">Numéro ou e-mail</label><input id="ab-contact" name="contact" required placeholder="06 12 34 56 78" /></div>
    <button class="btn" type="submit">Je m'abonne</button>
  </form>
)

// ---------- Partage WhatsApp ----------

export const PartageWhatsApp = ({ titre, url }: { titre: string; url: string }) => (
  <a class="btn non-imprime" href={`https://wa.me/?text=${encodeURIComponent(`${titre} – École Saint-Joseph de Maché\n${url}`)}`} target="_blank" rel="noopener"
    style="background:#00A884;display:inline-flex;align-items:center;gap:10px">
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z" /></svg>
    Partager sur WhatsApp
  </a>
)

export const Section = (p: { titre?: string; fond?: string; sousTitre?: string; children: Child; id?: string }) => (
  <section class="section" id={p.id} style={p.fond ? `background:${p.fond}` : ''}>
    <div class="wrap">
      {p.titre ? (
        <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:30px">
          <h2>{p.titre}</h2>{p.sousTitre ? <div class="gris" style="font-size:17px">{p.sousTitre}</div> : null}
        </div>
      ) : null}
      {p.children}
    </div>
  </section>
)
