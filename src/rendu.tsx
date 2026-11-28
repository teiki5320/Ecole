import type { Child } from 'hono/jsx'
import { alerteActive } from './donnees'
import { Layout } from './layout'
import type { Ctx } from './types'

// Rend une page publique complète (gabarit + bandeau d'alerte éventuel)
export async function page(c: Ctx, o: { titre: string; actif?: string; description?: string; statut?: number }, contenu: Child) {
  const alerte = await alerteActive(c.env)
  return c.html(<Layout titre={o.titre} actif={o.actif} alerte={alerte} description={o.description}>{contenu}</Layout>, (o.statut ?? 200) as 200)
}

// Lecture d'un formulaire : champs texte nettoyés et coupés à une longueur raisonnable
export async function formulaire(c: Ctx) {
  const corps = await c.req.parseBody()
  const lire = (cle: string, max = 2000) => String(corps[cle] ?? '').trim().slice(0, max)
  return { lire, robot: !!lire('site_web'), brut: corps }
}
