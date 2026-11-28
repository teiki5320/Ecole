import { raw } from 'hono/html'
import { Crayonne, EnTete, SousNav, couleurs, liensVie } from '../layout'
import { page } from '../rendu'
import type { App } from '../types'
import { Section } from '../ui'

const niveaux = [
  { cle: 'maternelle', nom: 'Maternelle', couleur: couleurs.beurre },
  { cle: 'cp-ce1', nom: 'CP-CE1', couleur: couleurs.bleu },
  { cle: 'ce2-cm2', nom: 'CE2-CM2', couleur: couleurs.lavande },
]

// Comptine originale écrite pour le site
const comptine = [
  ['Crayonne, crayon bleu,', 'se lève de bon matin,', 'il dessine un soleil', 'et deux petits lapins.'],
  ['Un trait pour la marelle,', 'un rond pour le ballon,', 'il colorie la cour', 'en rose et en marron.'],
  ['Quand la cloche sonne,', 'Crayonne fait coucou :', '« À demain les amis,', 'je garde vos bisous ! »'],
]

// Dessins à colorier : chaque forme « data-zone » se remplit au clic
const coloriages: { titre: string; svg: string }[] = [
  {
    titre: 'Crayonne',
    svg: `<rect data-zone x="20" y="40" width="80" height="170" rx="18"/><rect data-zone x="20" y="10" width="80" height="36" rx="16"/><path data-zone d="M20 206 L60 262 L100 206 Z"/><path data-zone d="M48 246 L60 262 L72 246 Z"/>
      <circle cx="46" cy="118" r="7" fill="#2E3350"/><circle cx="74" cy="118" r="7" fill="#2E3350"/><path d="M50 138 Q60 147 70 138" fill="none"/><path d="M100 160 Q118 150 116 128" fill="none"/>`,
  },
  {
    titre: "L'école",
    svg: `<path data-zone d="M10 120 L60 70 L110 120 Z"/><rect data-zone x="18" y="120" width="84" height="100"/><rect data-zone x="48" y="170" width="24" height="50"/><rect data-zone x="26" y="135" width="20" height="20"/><rect data-zone x="74" y="135" width="20" height="20"/>
      <circle data-zone cx="60" cy="100" r="9"/><circle data-zone cx="100" cy="30" r="14"/><path d="M0 220 H120" fill="none"/>`,
  },
  {
    titre: 'Le canard du lac',
    svg: `<path data-zone d="M5 200 Q60 180 115 200 V240 H5 Z"/><ellipse data-zone cx="55" cy="170" rx="40" ry="24"/><circle data-zone cx="88" cy="128" r="20"/><path data-zone d="M104 126 L120 132 L104 138 Z"/><path data-zone d="M30 166 Q50 150 70 168 Q50 178 30 166 Z"/>
      <circle cx="92" cy="122" r="3" fill="#2E3350"/>`,
  },
  {
    titre: 'La fleur',
    svg: `<path d="M60 130 V240" fill="none"/><path data-zone d="M60 200 Q30 180 28 160 Q50 168 60 190 Z"/><path data-zone d="M60 215 Q90 195 92 175 Q70 183 60 205 Z"/>
      ${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse data-zone cx="${60 + 26 * Math.cos((a * Math.PI) / 180)}" cy="${90 + 26 * Math.sin((a * Math.PI) / 180)}" rx="17" ry="17"/>`).join('')}<circle data-zone cx="60" cy="90" r="15"/>`,
  },
]

export function routesEnfants(app: App) {
  app.get('/enfants', (c) => {
    const niveau = niveaux.find((n) => n.cle === c.req.query('niveau')) ?? niveaux[0]
    return page(c, { titre: 'Coin des enfants', actif: 'vie' }, <>
      <EnTete titre="Le coin des enfants" fond="#FBF3DA" intro="Des petits jeux pour s'entraîner en s'amusant, une comptine et des coloriages à imprimer."
        avant={<SousNav liens={liensVie} actif="/enfants" couleur={couleurs.beurre} />} illustration={<Crayonne largeur={72} />} />
      <Section>
        <nav style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:28px" aria-label="Choisir son niveau">
          <span style="font-weight:700;align-self:center;margin-right:4px">Mon niveau :</span>
          {niveaux.map((n) => (
            <a href={`/enfants?niveau=${n.cle}`} class="puce" aria-current={n.cle === niveau.cle ? 'page' : undefined}
              style={`font-size:16px;padding:10px 18px;${n.cle === niveau.cle ? `background:${n.couleur};border-color:transparent` : ''}`}>{n.nom}</a>
          ))}
        </nav>
        <div id="jeux" data-niveau={niveau.cle} class="grille" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))">
          <div class="boite" style={`background:${couleurs.bleu};border:0`}>
            <h2 style="font-size:28px">Le jeu des nombres</h2>
            <p data-consigne="calcul" style="margin-top:6px" />
            <div data-jeu="calcul" style="min-height:190px" />
          </div>
          <div class="boite" style={`background:${couleurs.sauge};border:0`}>
            <h2 style="font-size:28px">Le jeu des lettres</h2>
            <p data-consigne="lettres" style="margin-top:6px" />
            <div data-jeu="lettres" style="min-height:190px" />
          </div>
        </div>
        <div class="boite" style={`background:${couleurs.rose};border:0;margin-top:20px`}>
          <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">
            <h2 style="font-size:28px">Le memory</h2>
            <button class="btn petit" type="button" data-rejouer="memory">Nouvelle partie</button>
          </div>
          <p style="margin-top:6px">Retourne les cartes deux par deux et retrouve les paires.</p>
          <div data-jeu="memory" style="display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));max-width:720px" />
        </div>
      </Section>

      <Section titre="La comptine de Crayonne" fond="#FBF3DA">
        <div style="display:flex;flex-wrap:wrap;gap:30px;align-items:flex-end">
          <div style="flex:1 1 420px;font-family:Fraunces,serif;font-size:22px;line-height:1.5">
            {comptine.map((s) => <p style="margin-bottom:18px">{s.map((l, i) => <>{i ? <br /> : null}{l}</>)}</p>)}
            <button class="btn" type="button" id="lire-comptine">Écouter la comptine</button>
          </div>
          <Crayonne largeur={110} />
        </div>
      </Section>

      <Section titre="Les coloriages" sousTitre="Choisis une couleur, puis touche le dessin">
        <div class="non-imprime" id="palette" style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:20px">
          {['#F7E6B5', '#F2C36B', '#F6D5D0', '#E9A49A', '#CFE0F2', '#9CC2E5', '#CFE3D4', '#7CC46A', '#DCD3F0', '#A898D6', '#F3DCC4', '#B98B5E', '#ffffff'].map((col, i) => (
            <button type="button" data-couleur={col} aria-label={`Couleur ${i + 1}`} style={`width:44px;height:44px;border-radius:50%;border:3px solid ${i === 0 ? couleurs.encre : '#fff'};background:${col};cursor:pointer;box-shadow:0 0 0 1px #D8D0C4`} />
          ))}
        </div>
        <div class="grille" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))">
          {coloriages.map((d) => (
            <figure class="boite" style="margin:0;text-align:center">
              <svg viewBox="0 0 120 250" width="100%" height="280" data-coloriage="" role="img" aria-label={`Coloriage : ${d.titre}`}
                style="fill:#fff;stroke:#2E3350;stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round">{raw(d.svg)}</svg>
              <figcaption class="titre" style="font-weight:600;font-size:20px;margin-top:8px">{d.titre}</figcaption>
            </figure>
          ))}
        </div>
        <p style="margin-top:20px" class="non-imprime"><button class="btn clair" type="button" onclick="window.print()">Imprimer les coloriages</button></p>
      </Section>
      <script>{raw(scriptJeux(comptine.map((s) => s.join(' ')).join(' ')))}</script>
    </>)
  })
}

const scriptJeux = (texteComptine: string) => `(()=>{
const N=document.getElementById('jeux').dataset.niveau;
const al=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const mel=t=>{t=[...t];for(let i=t.length-1;i>0;i--){const j=al(0,i);[t[i],t[j]]=[t[j],t[i]]}return t};
const bravo=['Bravo !','Super !','Génial !','Bien joué !','Excellent !'];
function choix(zone,question,bonne,options,suite){
  zone.innerHTML='';const q=document.createElement('div');q.innerHTML=question;q.style.cssText='font-family:Fraunces,serif;font-size:34px;margin:10px 0 14px;text-align:center';
  const b=document.createElement('div');b.style.cssText='display:flex;gap:10px;justify-content:center;flex-wrap:wrap';
  const m=document.createElement('div');m.style.cssText='text-align:center;font-weight:700;margin-top:12px;min-height:26px';m.setAttribute('aria-live','polite');
  for(const o of mel(options)){const x=document.createElement('button');x.type='button';x.textContent=o;x.className='btn';x.style.cssText='min-width:70px;font-size:24px;background:#fff;color:#2E3350';
    x.onclick=()=>{if(o===bonne){m.textContent=bravo[al(0,4)];x.style.background='#7CC46A';x.style.color='#fff';setTimeout(suite,900)}else{m.textContent='Essaie encore !';x.style.opacity='.4';x.disabled=true}};b.append(x)}
  zone.append(q,b,m)}
function proches(n,min){const s=new Set([n]);while(s.size<3){const v=n+al(-3,3);if(v>=min)s.add(v)}return[...s].map(String)}
const formes=['●','★','▲','■','♥'];
function calcul(){const z=document.querySelector('[data-jeu=calcul]'),c=document.querySelector('[data-consigne=calcul]');
  if(N==='maternelle'){c.textContent='Compte les formes et touche le bon nombre.';const n=al(1,6),f=formes[al(0,4)];
    choix(z,'<span style="color:#C9776A;letter-spacing:6px">'+f.repeat(n)+'</span>',String(n),proches(n,1),calcul)}
  else if(N==='cp-ce1'){c.textContent='Calcule et touche la bonne réponse.';const a=al(1,10),b=al(1,9),plus=Math.random()<.7||a<b;const r=plus?a+b:a-b;
    choix(z,a+(plus?' + ':' − ')+b+' = ?',String(r),proches(r,0),calcul)}
  else{c.textContent='Les tables de multiplication : à toi de jouer !';const a=al(2,9),b=al(2,10),r=a*b;
    const s=new Set([r]);while(s.size<4)s.add(r+al(-2,2)*(Math.random()<.5?a:1)||r+1);choix(z,a+' × '+b+' = ?',String(r),[...s].filter(v=>v>0).map(String),calcul)}}
const motsM=['A','B','C','D','E','L','M','O','P','R','S','T'];
const motsCP=['CHAT','LUNE','VÉLO','POMME','LAPIN','ÉCOLE','MAMAN','TABLE','SOLEIL','CANARD'];
const motsCM=['MARELLE','CARTABLE','BIBLIOTHÈQUE','MAÎTRESSE','RÉCRÉATION','GÉOGRAPHIE','DICTIONNAIRE','CALENDRIER'];
function lettres(){const z=document.querySelector('[data-jeu=lettres]'),c=document.querySelector('[data-consigne=lettres]');
  if(N==='maternelle'){const l=motsM[al(0,motsM.length-1)];c.textContent='Trouve la même lettre en minuscule.';
    const autres=mel(motsM.filter(x=>x!==l)).slice(0,2);choix(z,l,l.toLowerCase(),[l,...autres].map(x=>x.toLowerCase()),lettres)}
  else{const liste=N==='cp-ce1'?motsCP:motsCM,m=liste[al(0,liste.length-1)],i=al(0,m.length-1),l=m[i];
    c.textContent='Quelle lettre manque dans le mot ?';const alpha='AEIOULRSTNMCP'.split('').filter(x=>x!==l);
    choix(z,m.slice(0,i)+'<span style="color:#C9776A">_</span>'+m.slice(i+1),l,[l,...mel(alpha).slice(0,2)],lettres)}}
const symb=[['●','#E9A49A'],['★','#E8C46A'],['▲','#7CC46A'],['■','#9CC2E5'],['♥','#C9776A'],['◆','#A898D6'],['✿','#E2B184'],['☾','#5A88B8']];
function memory(){const z=document.querySelector('[data-jeu=memory]');z.innerHTML='';const n=N==='maternelle'?4:N==='cp-ce1'?6:8;
  let ouvertes=[],trouvees=0,bloque=false;
  for(const [s,col] of mel([...symb.slice(0,n),...symb.slice(0,n)])){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Carte cachée');
    b.style.cssText='height:86px;border-radius:16px;border:0;background:#fff;font-size:38px;cursor:pointer;color:transparent;box-shadow:0 2px 0 rgba(46,51,80,.1);transition:transform .2s';
    b.onclick=()=>{if(bloque||b.dataset.ok||ouvertes.includes(b))return;b.style.color=col;b.style.background='#FBF7F0';b.textContent=s;ouvertes.push(b);
      if(ouvertes.length===2){const[x,y]=ouvertes;if(x.textContent===y.textContent){x.dataset.ok=y.dataset.ok='1';ouvertes=[];trouvees++;
        if(trouvees===n)setTimeout(()=>{const m=document.createElement('div');m.style.cssText='grid-column:1/-1;font-weight:700;font-size:22px';m.textContent='Bravo, tu as trouvé toutes les paires !';z.append(m)},300)}
      else{bloque=true;setTimeout(()=>{for(const c of [x,y]){c.style.color='transparent';c.style.background='#fff'}ouvertes=[];bloque=false},900)}}};
    b.textContent=s;z.append(b)}}
calcul();lettres();memory();
document.querySelector('[data-rejouer=memory]').onclick=memory;
let couleur='#F7E6B5';
document.querySelectorAll('#palette button').forEach(b=>b.onclick=()=>{couleur=b.dataset.couleur;document.querySelectorAll('#palette button').forEach(x=>x.style.borderColor='#fff');b.style.borderColor='#2E3350'});
document.querySelectorAll('[data-coloriage] [data-zone]').forEach(z=>{z.style.cursor='pointer';z.addEventListener('click',()=>{z.style.fill=couleur})});
const bl=document.getElementById('lire-comptine');
if(!('speechSynthesis' in window))bl.style.display='none';
else bl.onclick=()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(${JSON.stringify(texteComptine)});u.lang='fr-FR';u.rate=.85;speechSynthesis.speak(u)};
})()`
