import { raw } from 'hono/html'
import type { Child } from 'hono/jsx'

export const couleurs = {
  creme: '#FBF7F0',
  encre: '#2E3350',
  doux: '#4A5070',
  gris: '#6B7090',
  beurre: '#F7E6B5',
  bleu: '#CFE0F2',
  sauge: '#CFE3D4',
  rose: '#F6D5D0',
  lavande: '#DCD3F0',
  peche: '#F3DCC4',
  bordure: '#E6DED2',
}

// Couleur de texte foncée assortie à chaque fond pastel (dates, étiquettes)
export const encreDe: Record<string, string> = {
  '#F7E6B5': '#7D6527', '#F6D5D0': '#A65C50', '#CFE0F2': '#3D5F8A',
  '#CFE3D4': '#3F6B4C', '#DCD3F0': '#5E4F94', '#F3DCC4': '#8A5A2E',
}

const nav = [
  { href: '/ecole', label: "L'école", fond: couleurs.beurre, cle: 'ecole' },
  { href: '/classes', label: 'Nos classes', fond: couleurs.bleu, cle: 'classes' },
  { href: '/actualites', label: "Vie de l'école", fond: couleurs.sauge, cle: 'vie' },
  { href: '/cantine', label: 'Cantine', fond: couleurs.rose, cle: 'cantine' },
  { href: '/infos', label: 'Infos pratiques', fond: couleurs.lavande, cle: 'infos' },
]

const css = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:${couleurs.creme};color:${couleurs.encre};font:17px/1.6 Nunito,system-ui,sans-serif;overflow-x:hidden}
h1,h2,h3,.titre{font-family:Fraunces,Georgia,serif;font-weight:500;line-height:1.08;margin:0}
h1{font-size:clamp(40px,5vw,66px);letter-spacing:-.5px}
h2{font-size:clamp(30px,4vw,46px)}
h3{font-size:22px;font-weight:600}
p{margin:0 0 12px}
a{color:#3D4A7A}a:hover{color:${couleurs.encre}}
img{max-width:100%}
.wrap{max-width:1140px;margin:0 auto;padding:0 clamp(16px,4vw,40px)}
.section{padding:clamp(36px,6vw,70px) 0}
.doux{color:${couleurs.doux}}.gris{color:${couleurs.gris}}
.intro{font-size:19px;line-height:1.6;color:${couleurs.doux};max-width:580px;margin:10px 0 0}
.btn{display:inline-block;padding:14px 24px;border-radius:16px;background:${couleurs.encre};color:#fff;font-weight:700;font-size:17px;text-decoration:none;border:0;cursor:pointer;font-family:inherit;transition:transform .2s cubic-bezier(.3,1.6,.5,1)}
.btn:hover{transform:translateY(-3px);color:#fff}
.btn.clair{background:#fff;color:${couleurs.encre};border:1.5px solid #D8D0C4}
.btn.petit{padding:9px 16px;font-size:15px;border-radius:12px}
.pastille{display:inline-flex;align-items:center;gap:8px;padding:7px 16px;border-radius:999px;background:#fff;border:1px solid ${couleurs.bordure};font-weight:700;font-size:14px;color:#8A6F68}
.nav{display:flex;flex-wrap:wrap;gap:8px}
.nav a{padding:10px 16px;border-radius:999px;color:${couleurs.encre};text-decoration:none;font-weight:700;font-size:15px;display:inline-block;transition:transform .2s cubic-bezier(.3,1.6,.5,1)}
.nav a:hover{transform:translateY(-3px)}
.nav a[aria-current=page]{box-shadow:inset 0 0 0 2px ${couleurs.encre}}
.sousnav{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}
.sousnav a,.puce{padding:8px 14px;border-radius:999px;background:#fff;border:1px solid ${couleurs.bordure};color:${couleurs.encre};text-decoration:none;font-weight:700;font-size:14px}
.sousnav a[aria-current=page],.puce.active{border-color:transparent}
.carte{display:block;text-decoration:none;color:inherit;border-radius:22px;transition:transform .25s ease,box-shadow .25s ease}
.carte:hover{transform:translateY(-6px);box-shadow:0 18px 30px rgba(46,51,80,.12);color:inherit}
.boite{background:#fff;border:1px solid ${couleurs.bordure};border-radius:22px;padding:24px}
.grille{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}
.grille.etroite{grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:18px}
.deux{display:flex;flex-wrap:wrap;gap:30px}.deux>.principal{flex:999 1 540px;min-width:0}.deux>aside{flex:1 1 300px;display:flex;flex-direction:column;gap:20px}
.etiquette{font-size:13px;font-weight:700;letter-spacing:.4px;text-transform:uppercase}
.alerte{background:#F2C36B;padding:11px 16px;font-weight:700;text-align:center;font-size:16px}
label{font-weight:700;display:block;margin:0 0 6px}
input,select,textarea{font:inherit;font-size:16px;width:100%;padding:11px 13px;border-radius:12px;border:1px solid #D8D0C4;background:#fff;color:${couleurs.encre}}
input[type=checkbox],input[type=radio]{width:auto;accent-color:${couleurs.encre}}
textarea{min-height:110px;resize:vertical}
.champ{margin-bottom:16px}
.champs{display:grid;gap:0 18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
.cache{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.ok{background:#CFE3D4;border-radius:16px;padding:16px 20px;font-weight:700}
.erreur{background:#F6D5D0;border-radius:16px;padding:16px 20px;font-weight:700}
.note{background:#FBF1D6;border-radius:18px;padding:14px 18px;font-size:15px;line-height:1.5}
.texte h2{font-size:28px;margin:26px 0 10px}.texte ul{padding-left:22px;margin:0 0 12px}.texte li{margin-bottom:4px}
.date{width:52px;flex:0 0 auto;text-align:center;border-radius:12px;padding:6px 0;line-height:1.1}
.date b{font-size:18px}.date span{font-size:12px;font-weight:700;text-transform:uppercase}
table{border-collapse:collapse;width:100%}
th,td{text-align:left;padding:10px 12px;border-bottom:1px solid ${couleurs.bordure};vertical-align:top;font-size:15px}
th{font-size:13px;text-transform:uppercase;letter-spacing:.4px;color:${couleurs.gris}}
.defile{overflow-x:auto}
footer a{color:${couleurs.gris}}
@keyframes saute{0%{transform:translate(0,0)}6%{transform:translate(30px,-40px)}12%,22%{transform:translate(60px,0)}28%{transform:translate(120px,-40px)}34%,44%{transform:translate(180px,0)}50%{transform:translate(240px,-40px)}56%,66%{transform:translate(300px,0)}72%{transform:translate(360px,-40px)}78%,88%{transform:translate(420px,0)}100%{transform:translate(0,0)}}
@keyframes page{0%,30%{transform:rotateY(0)}60%,100%{transform:rotateY(-170deg)}}
@keyframes crayon{0%,100%{transform:translateY(0) rotate(var(--r))}50%{transform:translateY(-10px) rotate(var(--r))}}
@keyframes trait{from{stroke-dashoffset:520}to{stroke-dashoffset:0}}
@keyframes flotte{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes vapeur{0%{transform:translateY(0);opacity:0}30%{opacity:.8}100%{transform:translateY(-30px);opacity:0}}
@keyframes cligne{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes coucou{0%,100%{transform:rotate(0)}50%{transform:rotate(-25deg)}}
@keyframes balance{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
.hero-illus{flex:1 1 420px;position:relative;height:380px}
.marelle{position:relative;max-width:1140px;margin:30px auto 0;height:170px}
.marelle>div{position:absolute;left:50%;bottom:20px;margin-left:-330px;width:660px;height:130px}
@media (max-width:720px){
  body{font-size:16px}
  .nav{gap:6px}.nav a{padding:8px 12px;font-size:14px}
  .hero-illus{height:260px;transform:scale(.72);transform-origin:center top;margin-bottom:-80px}
  .marelle{height:110px;margin-top:10px}.marelle>div{transform:scale(.5);transform-origin:center bottom}
  .cal .lib{display:none!important}
  .cal .jour{height:46px!important;padding:5px!important;font-size:14px}
}
@media print{header,footer,.alerte,.non-imprime{display:none!important}body{background:#fff}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`

// ---------- Illustrations animées ----------

export const Crayonne = ({ largeur = 60, style = '' }: { largeur?: number; style?: string }) => (
  <svg aria-hidden="true" width={largeur} height={Math.round((largeur * 270) / 120)} viewBox="0 0 120 270"
    style={`transform-origin:50% 95%;animation:balance 3s ease-in-out infinite;flex:0 0 auto;${style}`}>
    <rect x="20" y="40" width="80" height="170" rx="18" fill="#9CC2E5" />
    <rect x="20" y="40" width="80" height="26" rx="12" fill="#83AFD9" />
    <path d="M20 206 L60 262 L100 206 Z" fill="#F3E3C8" />
    <path d="M48 246 L60 262 L72 246 Z" fill="#5A88B8" />
    <rect x="20" y="10" width="80" height="36" rx="16" fill="#F6D5D0" />
    <ellipse cx="46" cy="118" rx="7" ry="9" fill="#2E3350" style="transform-box:fill-box;transform-origin:center;animation:cligne 4s infinite" />
    <ellipse cx="74" cy="118" rx="7" ry="9" fill="#2E3350" style="transform-box:fill-box;transform-origin:center;animation:cligne 4s infinite" />
    <circle cx="48" cy="115" r="2.4" fill="#fff" />
    <circle cx="76" cy="115" r="2.4" fill="#fff" />
    <path d="M50 138 Q60 147 70 138" stroke="#2E3350" stroke-width="4" fill="none" stroke-linecap="round" />
    <ellipse cx="34" cy="136" rx="8" ry="5" fill="#F6D5D0" />
    <ellipse cx="86" cy="136" rx="8" ry="5" fill="#F6D5D0" />
    <g style="transform-origin:100px 160px;animation:coucou 1.4s ease-in-out infinite">
      <path d="M100 160 Q118 150 116 128" stroke="#83AFD9" stroke-width="8" fill="none" stroke-linecap="round" />
    </g>
  </svg>
)

export const Crayon = ({ couleur, ombre, mine, rotation, hauteur = 170, style = '', delai = '0s' }:
  { couleur: string; ombre: string; mine: string; rotation: number; hauteur?: number; style?: string; delai?: string }) => (
  <svg aria-hidden="true" width={Math.round(hauteur / 5)} height={hauteur} viewBox="0 0 34 170"
    style={`--r:${rotation}deg;animation:crayon 3s ease-in-out infinite;animation-delay:${delai};${style}`}>
    <rect x="5" y="16" width="24" height="120" rx="3" fill={couleur} />
    <rect x="5" y="16" width="24" height="12" fill={ombre} />
    <path d="M5 136 L17 166 L29 136 Z" fill="#F3E3C8" />
    <path d="M13 156 L17 166 L21 156 Z" fill={mine} />
    <rect x="5" y="4" width="24" height="14" rx="4" fill="#F6D5D0" />
  </svg>
)

export const PileLivres = ({ style = '' }: { style?: string }) => (
  <svg aria-hidden="true" width="230" height="150" viewBox="0 0 230 150" style={style}>
    <rect x="10" y="104" width="200" height="34" rx="5" fill="#CFE0F2" /><rect x="10" y="104" width="14" height="34" fill="#B3CBE6" />
    <rect x="24" y="68" width="180" height="34" rx="5" fill="#F6D5D0" /><rect x="24" y="68" width="14" height="34" fill="#EDBDB6" />
    <rect x="18" y="32" width="190" height="34" rx="5" fill="#CFE3D4" /><rect x="18" y="32" width="14" height="34" fill="#B4D2BC" />
    <path d="M60 80 h110 M60 116 h120 M70 44 h100" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8" />
  </svg>
)

const ligne = (largeur = '100%') => <div style={`height:6px;border-radius:3px;background:${couleurs.bordure};width:${largeur}`} />

export const LivreAnime = ({ style = '' }: { style?: string }) => (
  <div aria-hidden="true" style={`width:250px;height:170px;perspective:900px;animation:flotte 4s ease-in-out infinite;${style}`}>
    <div style="position:absolute;left:0;top:0;width:125px;height:170px;background:#fff;border-radius:10px 2px 2px 10px;box-shadow:-4px 8px 16px rgba(46,51,80,.12);padding:26px 18px;display:flex;flex-direction:column;gap:10px">
      {ligne()}{ligne('80%')}{ligne()}<div style="height:40px;border-radius:6px;background:#F7E6B5;margin-top:6px" />
    </div>
    <div style="position:absolute;left:125px;top:0;width:125px;height:170px;background:#fff;border-radius:2px 10px 10px 2px;box-shadow:4px 8px 16px rgba(46,51,80,.12);padding:26px 18px;display:flex;flex-direction:column;gap:10px">
      <div style="height:40px;border-radius:6px;background:#DCD3F0" />{ligne()}{ligne('70%')}{ligne()}
    </div>
    <div style="position:absolute;left:125px;top:0;width:125px;height:170px;background:#FDFBF7;border-radius:2px 10px 10px 2px;transform-origin:left center;animation:page 5s ease-in-out infinite;box-shadow:2px 4px 10px rgba(46,51,80,.08)" />
  </div>
)

const casesMarelle: [number, number, string][] = [
  [32, 50, '1'], [92, 50, '2'], [152, 20, '3'], [152, 80, '4'], [212, 50, '5'], [272, 20, '6'],
  [272, 80, '7'], [332, 50, '8'], [392, 20, '9'], [386, 80, '10'], [452, 50, '11'],
]

export const Marelle = () => (
  <div class="marelle" aria-hidden="true">
    <div>
      <svg width="660" height="130" viewBox="0 0 660 130" fill="none" stroke="#B9AFA1" stroke-width="3" stroke-linejoin="round" stroke-dasharray="7 4">
        <rect x="10" y="35" width="60" height="60" rx="4" /><rect x="70" y="35" width="60" height="60" rx="4" />
        <rect x="130" y="5" width="60" height="60" rx="4" /><rect x="130" y="65" width="60" height="60" rx="4" />
        <rect x="190" y="35" width="60" height="60" rx="4" /><rect x="250" y="5" width="60" height="60" rx="4" />
        <rect x="250" y="65" width="60" height="60" rx="4" /><rect x="310" y="35" width="60" height="60" rx="4" />
        <rect x="370" y="5" width="60" height="60" rx="4" /><rect x="370" y="65" width="60" height="60" rx="4" />
        <rect x="430" y="35" width="60" height="60" rx="4" /><path d="M490 15 A 50 50 0 0 1 490 115" />
      </svg>
      <div style="position:absolute;inset:0;font-family:Fraunces,serif;font-size:22px;color:#9D9283">
        {casesMarelle.map(([x, y, t]) => <span style={`position:absolute;left:${x}px;top:${y}px`}>{t}</span>)}
        <span style="position:absolute;left:500px;top:50px;font-style:italic">Ciel</span>
      </div>
      <div style="position:absolute;left:28px;top:52px;width:26px;height:20px;border-radius:50%;background:#C9776A;box-shadow:0 4px 0 rgba(0,0,0,.1);animation:saute 7s ease-in-out infinite" />
    </div>
  </div>
)

export const Bol = () => (
  <svg aria-hidden="true" width="180" height="150" viewBox="0 0 180 150" style="flex:0 0 auto;max-width:40vw">
    <g stroke="#C9776A" stroke-width="4" stroke-linecap="round" fill="none">
      <path d="M70 40 q-8 -12 0 -24" style="animation:vapeur 2.4s ease-out infinite" />
      <path d="M90 40 q-8 -12 0 -24" style="animation:vapeur 2.4s ease-out infinite;animation-delay:.8s" />
      <path d="M110 40 q-8 -12 0 -24" style="animation:vapeur 2.4s ease-out infinite;animation-delay:1.6s" />
    </g>
    <ellipse cx="90" cy="118" rx="80" ry="14" fill="#E6DED2" />
    <path d="M20 70 H160 C160 110 130 124 90 124 C50 124 20 110 20 70 Z" fill="#F6D5D0" />
    <rect x="14" y="62" width="152" height="12" rx="6" fill="#EDBDB6" />
  </svg>
)

// ---------- Icônes (traits, 24×24) ----------

const chemins: Record<string, string> = {
  personne: '<circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3-6 7-6s7 2 7 6"/>',
  etoile: '<path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/>',
  livre: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
  crayon: '<path d="M3 17L17 3l4 4L7 21H3z"/><path d="M14 6l4 4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  toque: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  calendrier: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  maison: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  menu: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  cadenas: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  coeur: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  horloge: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  telephone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  lettre: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  epingle: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  cloche: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7v.5"/><path d="M12 17h.01"/>',
  partage: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
  document: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  jeu: '<rect x="3" y="7" width="18" height="10" rx="5"/><path d="M7 12h4M9 10v4M15 11h.01M17 13h.01"/>',
  main: '<path d="M7 11V5a1.5 1.5 0 0 1 3 0v5V4a1.5 1.5 0 0 1 3 0v6V5a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6 7s-5-2-6.5-4.5L3 12a1.5 1.5 0 0 1 2.5-1.5z"/>',
  ballon: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10z"/>',
}

export const Icone = ({ nom, taille = 24, couleur = couleurs.encre, epaisseur = 1.8 }: { nom: string; taille?: number; couleur?: string; epaisseur?: number }) => (
  <svg aria-hidden="true" width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke={couleur} stroke-width={epaisseur}
    stroke-linecap="round" stroke-linejoin="round">{raw(chemins[nom] ?? chemins.etoile)}</svg>
)

export const iconeClasse: Record<string, string> = {
  'ps-ms': 'personne', 'ms-gs': 'etoile', 'cp-ce1': 'livre', 'ce1-ce2': 'crayon', 'ce2-cm1': 'globe', cm2: 'toque',
}

// ---------- En-tête de page avec la mascotte ----------

export const EnTete = (p: { titre: string; intro?: string; fond?: string; illustration?: Child; avant?: Child; apres?: Child }) => (
  <section style={`padding:26px 0 36px;background:linear-gradient(${p.fond ?? '#EEF4FA'},${couleurs.creme})`}>
    <div class="wrap">
      {p.avant}
      <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px">
        <div style="flex:1 1 480px">
          <h1>{p.titre}</h1>
          {p.intro ? <p class="intro">{p.intro}</p> : null}
        </div>
        <div style="flex:0 0 auto;display:flex;align-items:flex-end;gap:14px">{p.illustration ?? <Crayonne largeur={60} />}</div>
      </div>
      {p.apres}
    </div>
  </section>
)

export const SousNav = ({ liens, actif, couleur }: { liens: { href: string; label: string }[]; actif: string; couleur: string }) => (
  <nav class="sousnav non-imprime" aria-label="Rubriques">
    {liens.map((l) => <a href={l.href} aria-current={l.href === actif ? 'page' : undefined} style={l.href === actif ? `background:${couleur}` : ''}>{l.label}</a>)}
  </nav>
)

export const liensVie = [
  { href: '/actualites', label: 'Actualités' }, { href: '/agenda', label: 'Agenda' }, { href: '/ogec', label: 'OGEC' },
  { href: '/bilboquet', label: 'Le Bilboquet' }, { href: '/enfants', label: 'Coin des enfants' }, { href: '/archives', label: 'Archives' },
]
export const liensInfos = [
  { href: '/infos', label: 'Infos pratiques' }, { href: '/preinscription', label: 'Pré-inscription' },
  { href: '/aide', label: 'Pose ta question' }, { href: '/contact', label: 'Contact' },
]

// ---------- Gabarit commun ----------

export const Layout = (p: { titre: string; actif?: string; alerte?: string | null; description?: string; children: Child }) => (
  <html lang="fr">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{p.titre} · École Saint-Joseph de Maché</title>
      <meta name="description" content={p.description ?? "École Saint-Joseph de Maché (Vendée) : nos classes de la Petite Section au CM2, la vie de l'école, la cantine et les infos pratiques."} />
      <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 270'%3E%3Crect x='20' y='40' width='80' height='170' rx='18' fill='%239CC2E5'/%3E%3Cpath d='M20 206 L60 262 L100 206 Z' fill='%23F3E3C8'/%3E%3Crect x='20' y='10' width='80' height='36' rx='16' fill='%23F6D5D0'/%3E%3C/svg%3E" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=Nunito:wght@400;600;700&display=swap" rel="stylesheet" />
      <style>{raw(css)}</style>
    </head>
    <body>
      {p.alerte ? <div class="alerte" role="alert">{p.alerte}</div> : null}
      <header class="wrap" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding-top:22px;padding-bottom:22px;max-width:1280px">
        <a href="/" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit">
          <span style={`width:54px;height:54px;border-radius:50%;background:${couleurs.rose};display:flex;align-items:center;justify-content:center;flex:0 0 auto`}>
            <Icone nom="maison" taille={28} epaisseur={2} />
          </span>
          <span style="line-height:1.1">
            <span style="display:block;font-family:Fraunces,serif;font-size:23px;font-weight:600">École Saint-Joseph</span>
            <span style="font-size:14px;color:#8A6F68;font-weight:700;letter-spacing:.5px">MACHÉ · VENDÉE</span>
          </span>
        </a>
        <nav class="nav" aria-label="Menu principal">
          {nav.map((n) => (
            <a href={n.href} style={`background:${n.fond}`} aria-current={p.actif === n.cle ? 'page' : undefined}>{n.label}</a>
          ))}
          <a href="/contact" style={`background:${couleurs.encre};color:#fff`} aria-current={p.actif === 'contact' ? 'page' : undefined}>Contact</a>
        </nav>
      </header>
      <main>{p.children}</main>
      <footer style={`border-top:1px solid ${couleurs.bordure};margin-top:50px;padding:34px 0 40px;font-size:15px;color:${couleurs.gris}`}>
        <div class="wrap" style="display:flex;flex-wrap:wrap;gap:24px;justify-content:space-between;align-items:flex-start">
          <div style="display:flex;gap:14px;align-items:flex-end">
            <Crayonne largeur={34} />
            <div style="line-height:1.5"><strong style={`color:${couleurs.encre}`}>École Saint-Joseph de Maché</strong><br />7 rue du Lac, 85190 Maché<br />02 51 54 23 05 · ec.mache.stjoseph@ddec85.org</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px 18px;max-width:560px">
            <a href="/actualites">Actualités</a><a href="/agenda">Agenda</a><a href="/ogec">OGEC</a><a href="/bilboquet">Le Bilboquet</a>
            <a href="/enfants">Coin des enfants</a><a href="/preinscription">Pré-inscription</a><a href="/aide">Pose ta question</a>
            <a href="/archives">Archives</a><a href="/mentions-legales">Mentions légales</a><a href="/confidentialite">Confidentialité</a>
          </div>
        </div>
        <div class="wrap" style="margin-top:20px;font-size:14px">École Saint-Joseph de Maché · Enseignement catholique de Vendée</div>
      </footer>
    </body>
  </html>
)
