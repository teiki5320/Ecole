import { raw } from 'hono/html'
import { aujourdhui, evenementsAVenir, toutesClasses } from '../donnees'
import { Crayonne, EnTete, SousNav, couleurs, liensVie } from '../layout'
import { page } from '../rendu'
import type { App, Evenement } from '../types'
import { LigneEvenement, couleurType, moisLongs, nomType } from '../ui'

const fleche = (d: string) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2E3350" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`

export function routesAgenda(app: App) {
  app.get('/agenda', async (c) => {
    const demande = c.req.query('mois') ?? ''
    const [a, m] = /^\d{4}-\d{2}$/.test(demande) ? demande.split('-').map(Number) : aujourdhui().split('-').map(Number)
    const debut = `${a}-${String(m).padStart(2, '0')}-01`
    const nbJours = new Date(Date.UTC(a, m, 0)).getUTCDate()
    const fin = `${a}-${String(m).padStart(2, '0')}-${nbJours}`
    const [classes, duMois, prochains] = await Promise.all([
      toutesClasses(c.env),
      c.env.DB.prepare('SELECT * FROM evenements WHERE date_debut <= ? AND COALESCE(date_fin, date_debut) >= ? ORDER BY date_debut').bind(fin, debut).all<Evenement>(),
      evenementsAVenir(c.env, 8),
    ])
    const decalage = (new Date(Date.UTC(a, m - 1, 1)).getUTCDay() + 6) % 7 // lundi = 0
    const precedent = m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, '0')}`
    const suivant = m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`
    const jourIso = (j: number) => `${a}-${String(m).padStart(2, '0')}-${String(j).padStart(2, '0')}`
    const ordre: Record<string, number> = { classe: 0, ecole: 1, ogec: 2, vacances: 3 }
    const ceJour = aujourdhui()

    return page(c, { titre: 'Agenda', actif: 'vie' }, <>
      <EnTete titre="L'agenda de l'école" fond="#EEF6F0" intro="Sorties, fêtes, réunions et vacances, au même endroit."
        avant={<SousNav liens={liensVie} actif="/agenda" couleur={couleurs.sauge} />}
        illustration={<><Crayonne largeur={60} /><a href="/agenda.ics" class="btn">Ajouter à mon téléphone</a></>} />
      <section style="padding:10px 0 70px">
        <div class="wrap deux">
          <div class="principal boite cal" style="border-radius:26px;padding:clamp(14px,3vw,26px)">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;gap:10px">
              <h2 class="titre" style="font-weight:600;font-size:28px">{moisLongs[m - 1].replace(/^./, (x) => x.toUpperCase())} {a}</h2>
              <div style="display:flex;gap:8px">
                <a href={`/agenda?mois=${precedent}`} aria-label="Mois précédent" style="width:44px;height:44px;border-radius:50%;border:1px solid #D8D0C4;background:#fff;display:flex;align-items:center;justify-content:center">{raw(fleche('M15 5l-7 7 7 7'))}</a>
                <a href={`/agenda?mois=${suivant}`} aria-label="Mois suivant" style="width:44px;height:44px;border-radius:50%;border:1px solid #D8D0C4;background:#fff;display:flex;align-items:center;justify-content:center">{raw(fleche('M9 5l7 7-7 7'))}</a>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;text-align:center;font-size:13px;font-weight:700;color:#6B7090;margin-bottom:6px">
              {['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'].map((j) => <div>{j}</div>)}
            </div>
            <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;font-size:16px;font-weight:700">
              {Array.from({ length: decalage }, () => <div />)}
              {Array.from({ length: nbJours }, (_, i) => {
                const iso = jourIso(i + 1)
                const ev = duMois.results.filter((e) => e.date_debut <= iso && (e.date_fin ?? e.date_debut) >= iso).sort((x, y) => ordre[x.type] - ordre[y.type])
                const weekend = (decalage + i) % 7 >= 5
                const fond = ev.length ? couleurType[ev[0].type] : '#F7F3EC'
                const montrer = ev.find((e) => e.type !== 'vacances' || e.date_debut === iso || i === 0)
                return (
                  <div class="jour" title={ev.map((e) => e.titre).join(' · ') || undefined}
                    style={`height:72px;border-radius:12px;background:${fond};padding:8px;overflow:hidden;${weekend && !ev.length ? 'color:#9A9FB5;' : ''}${iso === ceJour ? `box-shadow:inset 0 0 0 2px ${couleurs.encre};` : ''}`}>
                    {i + 1}
                    {montrer ? <div class="lib" style="font-size:11px;font-weight:700;margin-top:4px;line-height:1.2;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">{montrer.titre}</div> : null}
                    {ev.length > 1 ? <div class="lib" style="font-size:10px;color:#6B7090">+{ev.length - 1}</div> : null}
                  </div>
                )
              })}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:16px;margin-top:16px;font-size:14px;font-weight:700">
              {(['classe', 'ecole', 'ogec', 'vacances'] as const).map((t) => (
                <span style="display:inline-flex;align-items:center;gap:6px"><span style={`width:14px;height:14px;border-radius:4px;background:${couleurType[t]}`} />{nomType[t]}</span>
              ))}
            </div>
            {duMois.results.length ? (
              <details style="margin-top:18px">
                <summary style="cursor:pointer;font-weight:700">Les événements de ce mois ({duMois.results.length})</summary>
                <div style="display:flex;flex-direction:column;gap:10px;margin-top:12px">{duMois.results.map((e) => <LigneEvenement e={e} classes={classes} />)}</div>
              </details>
            ) : null}
          </div>
          <aside style="gap:14px">
            <h2 class="titre" style="font-weight:600;font-size:26px">Prochainement</h2>
            {prochains.length ? prochains.map((e) => <LigneEvenement e={e} classes={classes} />) : <p>Aucun événement à venir.</p>}
            <div class="note">Dates de vacances : calendrier officiel de la zone B (académie de Nantes). L'école et l'OGEC ajoutent leurs événements par simple message WhatsApp.</div>
          </aside>
        </div>
      </section>
    </>)
  })

  // Abonnement agenda pour le téléphone (format iCalendar)
  app.get('/agenda.ics', async (c) => {
    const { results } = await c.env.DB.prepare('SELECT * FROM evenements ORDER BY date_debut').all<Evenement>()
    const jour = (d: string) => d.replaceAll('-', '')
    const lendemain = (d: string) => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10)
    const echapper = (t: string) => t.replace(/\\/g, '\\\\').replace(/[,;]/g, (x) => `\\${x}`).replace(/\n/g, '\\n')
    const lignes = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ecole Saint-Joseph Mache//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:École Saint-Joseph de Maché']
    for (const e of results) {
      lignes.push('BEGIN:VEVENT', `UID:evt-${e.id}@ecole-saint-joseph-mache`, `DTSTAMP:${jour(aujourdhui())}T000000Z`, `DTSTART;VALUE=DATE:${jour(e.date_debut)}`,
        `DTEND;VALUE=DATE:${jour(lendemain(e.date_fin ?? e.date_debut))}`, `SUMMARY:${echapper(e.titre)}`)
      if (e.lieu) lignes.push(`LOCATION:${echapper(e.lieu)}`)
      if (e.lien) lignes.push(`URL:${e.lien}`)
      lignes.push('END:VEVENT')
    }
    lignes.push('END:VCALENDAR')
    return c.body(lignes.join('\r\n'), 200, { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="ecole-saint-joseph.ics"' })
  })
}
