import { Hono } from 'hono'
import { routesAdmin } from './admin'
import { Crayonne } from './layout'
import { routesAccueil } from './pages/accueil'
import { routesActualites } from './pages/actualites'
import { routesAgenda } from './pages/agenda'
import { routesClasses } from './pages/classes'
import { routesEcole } from './pages/ecole'
import { routesEnfants } from './pages/enfants'
import { routesInfos } from './pages/infos'
import { routesServices } from './pages/services'
import { page } from './rendu'
import type { Env } from './types'
import { Section } from './ui'
import { recevoirWebhook, verifierWebhook } from './whatsapp'

const app = new Hono<{ Bindings: Env }>()

routesAccueil(app)
routesEcole(app)
routesClasses(app)
routesActualites(app)
routesAgenda(app)
routesServices(app)
routesInfos(app)
routesEnfants(app)
routesAdmin(app)

// Webhook WhatsApp (API Cloud de Meta)
app.get('/webhook/whatsapp', (c) => verifierWebhook(c.env, new URL(c.req.url)))
app.post('/webhook/whatsapp', (c) => recevoirWebhook(c.env, c.req.raw, c.executionCtx))

app.get('/robots.txt', (c) => c.text('User-agent: *\nDisallow: /admin\nDisallow: /photos\n'))

app.notFound((c) => page(c, { titre: 'Page introuvable', statut: 404 }, (
  <Section>
    <div style="display:flex;gap:30px;align-items:flex-end;flex-wrap:wrap">
      <div style="flex:1 1 400px">
        <h1>Oups, page introuvable</h1>
        <p class="intro">Le caillou de la marelle a sauté un peu trop loin… Cette page n'existe pas ou a été déplacée.</p>
        <p style="margin-top:24px"><a class="btn" href="/">Retour à l'accueil</a></p>
      </div>
      <Crayonne largeur={90} />
    </div>
  </Section>
)))

app.onError((err, c) => {
  console.error(err)
  return c.text('Une erreur est survenue. Merci de réessayer dans un instant.', 500)
})

export default app
