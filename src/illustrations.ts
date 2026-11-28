// Images d'exemple générées à la volée (SVG pastel, jamais de personnes).
// Clé : exemples/<motif>-<n>.svg (version nette, « familles ») ou exemples/<motif>-<n>.flou.svg (version publique floutée).

const palettes = [
  ['#CFE0F2', '#EEF4FA', '#9CC2E5'], ['#CFE3D4', '#EEF6F0', '#8FBF9D'], ['#F7E6B5', '#FBF3DA', '#E8C46A'],
  ['#F6D5D0', '#FBEDEA', '#E9A49A'], ['#DCD3F0', '#F1EDF9', '#A898D6'], ['#F3DCC4', '#FAEEE2', '#E2B184'],
]

function hasard(graine: string) {
  let h = 2166136261
  for (const c of graine) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296
}

type Dessin = (r: () => number, p: string[]) => string

const nuages = (r: () => number) => [0, 1, 2].map(() => {
  const x = 60 + r() * 680, y = 50 + r() * 110, s = 0.7 + r() * 0.6
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="46" ry="22"/><ellipse cx="30" cy="-12" rx="30" ry="22"/><ellipse cx="-28" cy="-6" rx="24" ry="16"/></g>`
}).join('')

const soleil = (r: () => number) => `<circle cx="${620 + r() * 100}" cy="${90 + r() * 40}" r="44" fill="#F2C36B"/>`

const motifs: Record<string, Dessin> = {
  lac: (r) => `${soleil(r)}${nuages(r)}<rect y="360" width="800" height="240" fill="#9ED9F5"/><path d="M0 360 Q200 330 400 360 T800 360 V380 H0z" fill="#7CC46A"/>
    ${[0, 1, 2].map((i) => { const x = 160 + i * 190 + r() * 60, y = 440 + r() * 80; return `<g transform="translate(${x} ${y})"><ellipse rx="44" ry="24" fill="#FFF6D6"/><circle cx="34" cy="-26" r="18" fill="#FFF6D6"/><path d="M50 -26 l18 5 -18 5z" fill="#F2A65A"/><circle cx="38" cy="-30" r="3" fill="#2E3350"/></g>` }).join('')}
    <path d="M60 520 q30 -8 60 0 M560 560 q30 -8 60 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  sport: (r, p) => `<rect y="380" width="800" height="220" fill="#8FCB8A"/><path d="M0 470 H800" stroke="#fff" stroke-width="6" stroke-dasharray="30 20"/>
    ${[0, 1, 2].map((i) => `<rect x="${120 + i * 230}" y="${300 + r() * 30}" width="${14}" height="${90}" fill="${p[2]}"/><circle cx="${127 + i * 230}" cy="${290 + r() * 30}" r="16" fill="#F2C36B"/>`).join('')}
    <g transform="translate(${300 + r() * 200} ${470 + r() * 60})"><circle r="42" fill="#fff"/><path d="M0 -42 l14 20 -9 24 h-10 l-9 -24z M-40 -6 l26 -2 M40 -6 l-26 -2" stroke="#2E3350" stroke-width="5" fill="#2E3350" stroke-linejoin="round"/></g>${nuages(r)}`,
  fete: (r) => `${[0, 1, 2].map((k) => `<path d="M0 ${60 + k * 70} Q400 ${150 + k * 70} 800 ${60 + k * 70}" stroke="#B9AFA1" stroke-width="3" fill="none"/>` +
      Array.from({ length: 9 }, (_, i) => { const x = 50 + i * 88, y = 60 + k * 70 + Math.sin((i / 8) * Math.PI) * 80; const c = palettes[(i + k) % 6][2]; return `<path d="M${x - 22} ${y} L${x + 22} ${y} L${x} ${y + 44}z" fill="${c}"/>` }).join('')).join('')}
    ${Array.from({ length: 5 }, () => { const x = 100 + r() * 600, y = 360 + r() * 160, c = palettes[Math.floor(r() * 6)][2]; return `<ellipse cx="${x}" cy="${y}" rx="40" ry="50" fill="${c}"/><path d="M${x} ${y + 50} q10 40 -6 80" stroke="#B9AFA1" stroke-width="3" fill="none"/>` }).join('')}`,
  livres: (r) => `${Array.from({ length: 7 }, (_, i) => { const h = 200 + r() * 140, w = 60 + r() * 30, c = palettes[i % 6]; return `<rect x="${60 + i * 98}" y="${520 - h}" width="${w}" height="${h}" rx="8" fill="${c[2]}"/><rect x="${60 + i * 98}" y="${540 - h}" width="${w}" height="14" fill="#fff" opacity=".6"/>` }).join('')}
    <rect y="520" width="800" height="80" fill="#E2B184"/>`,
  jardin: (r) => `${soleil(r)}${nuages(r)}<rect y="400" width="800" height="200" fill="#B98B5E"/><rect y="390" width="800" height="24" fill="#8FCB8A"/>
    ${Array.from({ length: 6 }, (_, i) => { const x = 80 + i * 125 + r() * 20, h = 80 + r() * 90, c = palettes[Math.floor(r() * 6)][2]; return `<path d="M${x} 400 V${400 - h}" stroke="#5E9E5A" stroke-width="7"/><ellipse cx="${x - 18}" cy="${430 - h / 2}" rx="20" ry="9" fill="#7CC46A"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x + 18 * Math.cos((a * Math.PI) / 180)}" cy="${400 - h + 18 * Math.sin((a * Math.PI) / 180)}" rx="14" ry="14" fill="${c}"/>`).join('')}<circle cx="${x}" cy="${400 - h}" r="11" fill="#F2C36B"/>` }).join('')}`,
  musee: (r) => `<rect y="460" width="800" height="140" fill="#E6DED2"/>${[0, 1, 2].map((i) => { const c = palettes[Math.floor(r() * 6)]; const x = 80 + i * 230; return `<rect x="${x}" y="150" width="180" height="230" rx="6" fill="#C9A86A"/><rect x="${x + 16}" y="166" width="148" height="198" fill="${c[1]}"/>
      <circle cx="${x + 60 + r() * 50}" cy="${230 + r() * 60}" r="${24 + r() * 20}" fill="${c[2]}"/><path d="M${x + 16} 364 L${x + 70} 300 L${x + 110} 340 L${x + 164} 280 V364z" fill="${c[0]}"/>` }).join('')}`,
  neige: (r) => `<rect width="800" height="600" fill="#DDE9F5"/><path d="M0 430 Q200 380 400 430 T800 420 V600 H0z" fill="#fff"/>
    <g transform="translate(${520 + r() * 100} 380)"><circle cy="40" r="60" fill="#fff" stroke="#CFE0F2" stroke-width="4"/><circle cy="-40" r="40" fill="#fff" stroke="#CFE0F2" stroke-width="4"/><circle cx="-12" cy="-46" r="5" fill="#2E3350"/><circle cx="12" cy="-46" r="5" fill="#2E3350"/><path d="M0 -36 l26 6 -26 6z" fill="#F2A65A"/><rect x="-36" y="-6" width="72" height="12" rx="6" fill="#E9A49A"/></g>
    ${Array.from({ length: 40 }, () => `<circle cx="${r() * 800}" cy="${r() * 420}" r="${3 + r() * 5}" fill="#fff"/>`).join('')}`,
  cirque: (r, p) => `<path d="M140 470 L400 120 L660 470z" fill="${p[2]}"/><path d="M240 470 L400 120 L300 470z M500 470 L400 120 L560 470z" fill="#fff"/><path d="M400 120 v-50" stroke="#2E3350" stroke-width="5"/><path d="M400 70 l50 14 -50 14z" fill="#E9A49A"/>
    <rect x="360" y="370" width="80" height="100" rx="40" fill="#2E3350" opacity=".85"/><rect y="470" width="800" height="130" fill="#E8C46A"/>${Array.from({ length: 12 }, () => `<circle cx="${r() * 800}" cy="${r() * 300}" r="5" fill="${palettes[Math.floor(r() * 6)][2]}"/>`).join('')}`,
  cuisine: (r) => `<rect y="420" width="800" height="180" fill="#E2B184"/>${[0, 1, 2].map((i) => { const x = 170 + i * 230; const c = palettes[Math.floor(r() * 6)][2]; return `<ellipse cx="${x}" cy="420" rx="90" ry="18" fill="#fff"/><circle cx="${x}" cy="380" r="${40 + r() * 20}" fill="${c}"/><path d="M${x - 10} ${330 - r() * 20} q-8 -12 0 -24 M${x + 14} ${330 - r() * 20} q-8 -12 0 -24" stroke="#C9776A" stroke-width="4" fill="none" stroke-linecap="round"/>` }).join('')}
    <path d="M80 200 h640" stroke="#B9AFA1" stroke-width="4"/>${[150, 300, 450, 600].map((x) => `<path d="M${x} 200 v40" stroke="#B9AFA1" stroke-width="3"/><circle cx="${x}" cy="${256}" r="16" fill="#F7E6B5"/>`).join('')}`,
  musique: (r) => `${[0, 1, 2, 3, 4].map((i) => `<path d="M40 ${180 + i * 34} H760" stroke="#B9AFA1" stroke-width="3"/>`).join('')}
    ${Array.from({ length: 7 }, (_, i) => { const x = 100 + i * 95, y = 190 + r() * 130, c = palettes[i % 6][2]; return `<ellipse cx="${x}" cy="${y}" rx="22" ry="16" fill="${c}" transform="rotate(-20 ${x} ${y})"/><path d="M${x + 20} ${y} V${y - 100}" stroke="${c}" stroke-width="6"/>` }).join('')}
    <g transform="translate(${180 + r() * 400} 470)"><rect x="-90" y="-40" width="180" height="80" rx="16" fill="#E9A49A"/><circle r="26" fill="#2E3350" opacity=".8"/></g>`,
  espace: (r) => `<rect width="800" height="600" fill="#2E3350"/>${Array.from({ length: 60 }, () => `<circle cx="${r() * 800}" cy="${r() * 600}" r="${1 + r() * 2.5}" fill="#fff"/>`).join('')}
    <circle cx="${200 + r() * 100}" cy="${380}" r="110" fill="#E9A49A"/><ellipse cx="${250}" cy="380" rx="170" ry="26" fill="none" stroke="#F7E6B5" stroke-width="10"/><circle cx="${580 + r() * 80}" cy="${160}" r="60" fill="#CFE0F2"/>
    <g transform="translate(560 420) rotate(-30)"><path d="M0 -70 Q30 -30 26 40 H-26 Q-30 -30 0 -70z" fill="#fff"/><circle cy="-14" r="13" fill="#9CC2E5"/><path d="M-26 20 l-20 30 h20z M26 20 l20 30 h-20z" fill="#E9A49A"/><path d="M-14 44 q14 40 28 0" fill="#F2C36B"/></g>`,
  foret: (r) => `${nuages(r)}<rect y="440" width="800" height="160" fill="#8FCB8A"/>${Array.from({ length: 8 }, (_, i) => { const x = 50 + i * 100 + r() * 30, h = 160 + r() * 120; return `<rect x="${x - 10}" y="${440 - h * 0.35}" width="20" height="${h * 0.35}" fill="#B98B5E"/><path d="M${x} ${440 - h} L${x + 60} ${440 - h * 0.3} H${x - 60}z" fill="${['#5E9E5A', '#7CC46A', '#8FBF9D'][i % 3]}"/>` }).join('')}
    ${Array.from({ length: 4 }, () => { const x = 80 + r() * 640, y = 480 + r() * 80; return `<path d="M${x - 18} ${y} q18 -30 36 0z" fill="#E9A49A"/><rect x="${x - 4}" y="${y}" width="8" height="14" fill="#fff"/>` }).join('')}`,
  plage: (r) => `${soleil(r)}${nuages(r)}<rect y="330" width="800" height="120" fill="#9ED9F5"/><rect y="440" width="800" height="160" fill="#F3DCC4"/>
    <path d="M0 440 q50 -14 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0" fill="#fff" opacity=".7"/>
    <g transform="translate(${180 + r() * 100} 470)"><path d="M0 -10 V-160" stroke="#B98B5E" stroke-width="6"/><path d="M-110 -150 Q0 -230 110 -150z" fill="#E9A49A"/><path d="M-36 -150 Q0 -230 36 -150z" fill="#fff"/></g>
    <g transform="translate(${520 + r() * 120} 520)"><path d="M-40 0 h80 l-12 -50 h-56z" fill="#9CC2E5"/><path d="M-20 -50 q20 -40 40 0" stroke="#2E3350" stroke-width="4" fill="none"/></g>`,
  science: (r, p) => `<rect y="460" width="800" height="140" fill="#E6DED2"/>${[0, 1, 2].map((i) => { const x = 200 + i * 200, c = palettes[(i * 2 + Math.floor(r() * 2)) % 6][2]; return `<path d="M${x - 24} 260 V340 L${x - 70} 450 Q${x} 470 ${x + 70} 450 L${x + 24} 340 V260z" fill="#fff" stroke="#B9AFA1" stroke-width="4"/><path d="M${x - 50} 400 L${x - 70} 450 Q${x} 470 ${x + 70} 450 L${x + 50} 400z" fill="${c}"/>${[0, 1, 2].map(() => `<circle cx="${x - 20 + r() * 40}" cy="${330 - r() * 120}" r="${6 + r() * 8}" fill="${c}" opacity=".7"/>`).join('')}` }).join('')}<rect x="120" y="250" width="560" height="10" rx="5" fill="${p[2]}"/>`,
  carnaval: (r) => `${Array.from({ length: 70 }, () => `<rect x="${r() * 800}" y="${r() * 600}" width="10" height="10" rx="2" fill="${palettes[Math.floor(r() * 6)][2]}" transform="rotate(${r() * 90} ${r() * 800} ${r() * 600})"/>`).join('')}
    <g transform="translate(400 300)"><path d="M-170 -20 Q-150 -90 -60 -60 Q0 -40 60 -60 Q150 -90 170 -20 Q150 60 60 40 Q0 20 -60 40 Q-150 60 -170 -20z" fill="#DCD3F0" stroke="#A898D6" stroke-width="6"/><ellipse cx="-80" cy="-10" rx="38" ry="24" fill="#FBF7F0"/><ellipse cx="80" cy="-10" rx="38" ry="24" fill="#FBF7F0"/><path d="M150 -60 q60 -80 40 -150" stroke="#E9A49A" stroke-width="10" fill="none" stroke-linecap="round"/></g>`,
  velo: (r) => `${soleil(r)}${nuages(r)}<rect y="440" width="800" height="160" fill="#B9AFA1"/><path d="M0 520 H800" stroke="#fff" stroke-width="8" stroke-dasharray="40 30"/>
    <g transform="translate(${260 + r() * 200} 380)" fill="none" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><circle cx="-90" cy="40" r="56" stroke="#2E3350"/><circle cx="90" cy="40" r="56" stroke="#2E3350"/><path d="M-90 40 L-20 -40 H70 L90 40 M-20 -40 L0 40 L70 -40 M-30 -60 h30 M60 -70 l10 30" stroke="#E9A49A"/></g>`,
  ferme: (r) => `${soleil(r)}${nuages(r)}<rect y="420" width="800" height="180" fill="#8FCB8A"/><path d="M80 420 V260 L190 180 L300 260 V420z" fill="#E9A49A"/><path d="M60 270 L190 170 L320 270" stroke="#B8665B" stroke-width="16" fill="none" stroke-linecap="round"/><rect x="155" y="320" width="70" height="100" fill="#fff"/>
    ${[0, 1].map((i) => { const x = 450 + i * 160 + r() * 30, y = 470 + r() * 30; return `<g transform="translate(${x} ${y})"><ellipse rx="60" ry="36" fill="#fff"/><ellipse cx="-20" cy="-6" rx="16" ry="12" fill="#2E3350" opacity=".85"/><circle cx="58" cy="-26" r="24" fill="#fff"/><circle cx="64" cy="-30" r="4" fill="#2E3350"/><path d="M-40 30 v34 M40 30 v34" stroke="#fff" stroke-width="12"/></g>` }).join('')}
    <path d="M30 470 h740" stroke="#C9A86A" stroke-width="6" stroke-dasharray="4 40"/>`,
}

export const MOTIFS = Object.keys(motifs)

export function illustrationExemple(cle: string): string | null {
  const m = cle.match(/^exemples\/([a-z]+)-(\d+)(\.flou)?\.svg$/)
  if (!m || !motifs[m[1]]) return null
  const [, motif, n, flou] = m
  const r = hasard(`${motif}-${n}`)
  const p = palettes[(Number(n) + motif.length) % palettes.length]
  const dessin = motifs[motif](r, p)
  const fond = `<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[0]}"/></linearGradient>${flou ? '<filter id="b"><feGaussianBlur stdDeviation="14"/></filter>' : ''}</defs><rect width="800" height="600" fill="url(#f)"/>`
  const etiquette = flou
    ? '<g><rect x="20" y="540" width="330" height="40" rx="20" fill="#fff" opacity=".9"/><text x="40" y="567" font-family="Nunito,sans-serif" font-size="20" font-weight="700" fill="#2E3350">Version publique (floutée)</text></g>'
    : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">${fond}<g${flou ? ' filter="url(#b)"' : ''}>${dessin}</g>${etiquette}</svg>`
}
