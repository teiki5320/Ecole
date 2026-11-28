import type { Child } from 'hono/jsx'

export const couleurs = {
  creme: '#FBF7F0',
  encre: '#2E3350',
  doux: '#4A5070',
  beurre: '#F7E6B5',
  bleu: '#CFE0F2',
  sauge: '#CFE3D4',
  rose: '#F6D5D0',
  lavande: '#DCD3F0',
}

const nav = [
  { href: '/', label: "L'école", fond: couleurs.beurre, cle: 'ecole' },
  { href: '/classes/cp-ce1', label: 'Nos classes', fond: couleurs.bleu, cle: 'classes' },
  { href: '/agenda', label: "Vie de l'école", fond: couleurs.sauge, cle: 'agenda' },
  { href: '/cantine', label: 'Cantine', fond: couleurs.rose, cle: 'cantine' },
  { href: '/infos', label: 'Infos pratiques', fond: couleurs.lavande, cle: 'infos' },
]

const css = `
*{box-sizing:border-box}
body{margin:0;background:${couleurs.creme};color:${couleurs.encre};font:17px/1.6 Nunito,system-ui,sans-serif}
h1,h2,h3{font-family:Fraunces,Georgia,serif;font-weight:500;line-height:1.08;margin:0}
a{color:#3D4A7A}
.wrap{max-width:1140px;margin:0 auto;padding:0 clamp(16px,4vw,40px)}
.nav a{padding:10px 16px;border-radius:999px;color:${couleurs.encre};text-decoration:none;font-weight:700;font-size:15px;display:inline-block;transition:transform .2s}
.nav a:hover{transform:translateY(-3px)}
.nav a[aria-current=page]{box-shadow:inset 0 0 0 2px ${couleurs.encre}}
.carte{display:block;text-decoration:none;color:inherit;border-radius:22px;transition:transform .25s,box-shadow .25s}
.carte:hover{transform:translateY(-6px);box-shadow:0 18px 30px rgba(46,51,80,.12)}
.grille{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}
.alerte{background:#F2C36B;padding:12px 0;font-weight:700;text-align:center}
@keyframes cligne{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes coucou{0%,100%{transform:rotate(0)}50%{transform:rotate(-25deg)}}
@keyframes balance{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`

export const Crayonne = ({ largeur = 60 }: { largeur?: number }) => (
  <svg aria-hidden="true" width={largeur} height={Math.round((largeur * 270) / 120)} viewBox="0 0 120 270"
    style="transform-origin:50% 95%;animation:balance 3s ease-in-out infinite">
    <rect x="20" y="40" width="80" height="170" rx="18" fill="#9CC2E5" />
    <rect x="20" y="40" width="80" height="26" rx="12" fill="#83AFD9" />
    <path d="M20 206 L60 262 L100 206 Z" fill="#F3E3C8" />
    <path d="M48 246 L60 262 L72 246 Z" fill="#5A88B8" />
    <rect x="20" y="10" width="80" height="36" rx="16" fill="#F6D5D0" />
    <ellipse cx="46" cy="118" rx="7" ry="9" fill="#2E3350" style="transform-box:fill-box;transform-origin:center;animation:cligne 4s infinite" />
    <ellipse cx="74" cy="118" rx="7" ry="9" fill="#2E3350" style="transform-box:fill-box;transform-origin:center;animation:cligne 4s infinite" />
    <path d="M50 138 Q60 147 70 138" stroke="#2E3350" stroke-width="4" fill="none" stroke-linecap="round" />
    <ellipse cx="34" cy="136" rx="8" ry="5" fill="#F6D5D0" />
    <ellipse cx="86" cy="136" rx="8" ry="5" fill="#F6D5D0" />
    <g style="transform-origin:100px 160px;animation:coucou 1.4s ease-in-out infinite">
      <path d="M100 160 Q118 150 116 128" stroke="#83AFD9" stroke-width="8" fill="none" stroke-linecap="round" />
    </g>
  </svg>
)

export const Layout = (p: { titre: string; actif?: string; alerte?: string | null; children: Child }) => (
  <html lang="fr">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{p.titre} · École Saint-Joseph de Maché</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Nunito:wght@400;600;700&display=swap" rel="stylesheet" />
      <style dangerouslySetInnerHTML={{ __html: css }} />
    </head>
    <body>
      {p.alerte ? <div class="alerte" role="alert">{p.alerte}</div> : null}
      <header class="wrap" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding-top:22px;padding-bottom:22px">
        <a href="/" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit">
          <span style={`width:54px;height:54px;border-radius:50%;background:${couleurs.rose};display:flex;align-items:center;justify-content:center`}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={couleurs.encre} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></svg>
          </span>
          <span style="line-height:1.1"><span style="display:block;font-family:Fraunces,serif;font-size:23px;font-weight:600">École Saint-Joseph</span><span style="font-size:14px;color:#8A6F68;font-weight:700">Maché · Vendée</span></span>
        </a>
        <nav class="nav" style="display:flex;flex-wrap:wrap;gap:8px" aria-label="Menu principal">
          {nav.map((n) => (
            <a href={n.href} style={`background:${n.fond}`} aria-current={p.actif === n.cle ? 'page' : undefined}>{n.label}</a>
          ))}
          <a href="/infos#contact" style={`background:${couleurs.encre};color:#fff`}>Contact</a>
        </nav>
      </header>
      <main>{p.children}</main>
      <footer style="border-top:1px solid #E6DED2;margin-top:60px;padding:30px 16px;text-align:center;font-size:14px;color:#6B7090">
        École Saint-Joseph · 7 rue du Lac, 85190 Maché · 02 51 54 23 05 · ec.mache.stjoseph@ddec85.org
      </footer>
    </body>
  </html>
)
