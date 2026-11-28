import { produireVersionPublique } from './floutage'
import { reglage } from './donnees'
import { notifierAbonnes } from './notifications'
import type { Env, Membre } from './types'

const GRAPH = 'https://graph.facebook.com/v21.0'

type Brouillon = { texte?: string; medias: string[]; classe?: string | null; question_posee?: boolean; type?: 'nouvelle' | 'evenement' }

/**
 * Canal d'échange : l'API WhatsApp Cloud de Meta en production,
 * ou le simulateur (/admin/simulateur) qui enregistre les réponses en base.
 */
export type Canal = {
  origine: string
  envoyer(to: string, payload: Record<string, unknown>): Promise<void>
  media(id: string): Promise<string> // renvoie la clé R2 de la photo enregistrée
}

export const canalMeta = (env: Env, origine: string): Canal => ({
  origine,
  async envoyer(to, payload) {
    const r = await fetch(`${GRAPH}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', to, ...payload }),
    })
    if (!r.ok) console.error('Envoi WhatsApp refusé', r.status, await r.text())
  },
  async media(mediaId) {
    const info = await fetch(`${GRAPH}/${mediaId}`, { headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}` } })
    const { url, mime_type } = (await info.json()) as { url: string; mime_type: string }
    const fichier = await fetch(url, { headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}` } })
    const cle = `originales/${crypto.randomUUID()}.${mime_type.includes('png') ? 'png' : 'jpg'}`
    await env.PHOTOS.put(cle, fichier.body, { httpMetadata: { contentType: mime_type } })
    return cle
  },
})

export const canalSimulateur = (env: Env, origine: string): Canal => ({
  origine,
  async envoyer(to, payload) {
    await env.DB.prepare("INSERT INTO simulateur_messages (telephone, sens, contenu) VALUES (?, 'sortant', ?)").bind(to, JSON.stringify(payload)).run()
  },
  async media(id) { return id }, // dans le simulateur, l'« image » est déjà une clé d'image d'exemple
})

// ---------- Messages types ----------

const texte = (c: Canal, to: string, body: string) => c.envoyer(to, { type: 'text', text: { body } })

const boutons = (c: Canal, to: string, body: string, liste: [string, string][]) => c.envoyer(to, {
  type: 'interactive',
  interactive: { type: 'button', body: { text: body }, action: { buttons: liste.map(([id, title]) => ({ type: 'reply', reply: { id, title } })) } },
})

async function demanderClasse(env: Env, c: Canal, to: string, question: string, avecToute: boolean) {
  const { results } = await env.DB.prepare('SELECT slug, nom FROM classes ORDER BY ordre').all<{ slug: string; nom: string }>()
  const rows = results.map((x) => ({ id: `classe:${x.slug}`, title: x.nom }))
  if (avecToute) rows.push({ id: 'classe:ecole', title: "Toute l'école" })
  await c.envoyer(to, {
    type: 'interactive',
    interactive: { type: 'list', body: { text: question }, action: { button: 'Choisir', sections: [{ title: 'Classes', rows }] } },
  })
}

const demanderVisibilite = (c: Canal, to: string) => boutons(c, to,
  "Qui peut voir ces photos ?\n« Tout le monde » : visages floutés.\n« Les familles » : avec le code de la classe.",
  [['vis:public', 'Tout le monde'], ['vis:familles', 'Les familles']])

// ---------- Conversations ----------

async function lireConversation(env: Env, tel: string) {
  const row = await env.DB.prepare('SELECT etape, brouillon FROM conversations WHERE telephone = ?').bind(tel).first<{ etape: string; brouillon: string }>()
  return row ? { etape: row.etape, brouillon: JSON.parse(row.brouillon) as Brouillon } : null
}

async function ecrireConversation(env: Env, tel: string, etape: string, brouillon: Brouillon) {
  await env.DB.prepare(
    `INSERT INTO conversations (telephone, etape, brouillon, maj_le) VALUES (?, ?, ?, datetime('now'))
     ON CONFLICT(telephone) DO UPDATE SET etape = excluded.etape, brouillon = excluded.brouillon, maj_le = excluded.maj_le`,
  ).bind(tel, etape, JSON.stringify(brouillon)).run()
}

const effacerConversation = (env: Env, tel: string) => env.DB.prepare('DELETE FROM conversations WHERE telephone = ?').bind(tel).run()

export const titreDepuis = (t?: string) => {
  const premiere = (t || '').split(/[.!?\n]/)[0].trim()
  if (!premiere) return 'Les nouvelles de la classe'
  return premiere.length > 70 ? premiere.slice(0, 67) + '…' : premiere
}

// « 12/12/2026 », « 12/12 », « 12-12-26 » → '2026-12-12'
export function lireDate(t: string): string | null {
  const m = t.match(/(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?/)
  if (!m) return null
  const j = Number(m[1]), mo = Number(m[2])
  if (j < 1 || j > 31 || mo < 1 || mo > 12) return null
  const maintenant = new Date()
  let a = m[3] ? Number(m[3]) : maintenant.getUTCFullYear()
  if (a < 100) a += 2000
  if (!m[3] && new Date(Date.UTC(a, mo - 1, j)) < maintenant) a += 1
  return `${a}-${String(mo).padStart(2, '0')}-${String(j).padStart(2, '0')}`
}

// ---------- Parcours « publier » (membres de l'équipe) ----------

async function parcoursMembre(env: Env, c: Canal, m: Membre, msg: any) {
  const conv = await lireConversation(env, m.telephone)
  const brouillon: Brouillon = conv?.brouillon ?? { medias: [] }

  if (msg.type === 'image') {
    brouillon.medias.push(await c.media(msg.image.id))
    if (msg.image.caption) brouillon.texte = [brouillon.texte, msg.image.caption].filter(Boolean).join('\n')
    if (!brouillon.question_posee) {
      brouillon.question_posee = true
      await ecrireConversation(env, m.telephone, 'attente_classe', brouillon)
      await demanderClasse(env, c, m.telephone, `Merci, j'ai bien reçu ${brouillon.medias.length > 1 ? `${brouillon.medias.length} photos` : 'la photo'}. Pour quelle classe ?`, true)
    } else {
      await ecrireConversation(env, m.telephone, conv?.etape ?? 'attente_classe', brouillon)
    }
    return
  }

  if (msg.type === 'text') {
    const corps: string = msg.text.body.trim()

    if (conv?.etape.startsWith('modifier:')) {
      const id = Number(conv.etape.slice(9))
      await env.DB.prepare('UPDATE articles SET texte = ?, titre = ? WHERE id = ?').bind(corps, titreDepuis(corps), id).run()
      await effacerConversation(env, m.telephone)
      await boutons(c, m.telephone, `C'est modifié ! ${c.origine}/articles/${id}`, [[`retirer:${id}`, "Retirer l'article"]])
      return
    }

    if (conv?.etape === 'ogec_date') {
      const date = lireDate(corps)
      if (!date) { await texte(c, m.telephone, 'Je n\'ai pas compris la date. Écrivez-la comme ceci : 12/12/2026'); return }
      const titre = titreDepuis(brouillon.texte)
      const lien = brouillon.texte?.match(/https?:\/\/\S+/)?.[0] ?? null
      await env.DB.prepare("INSERT INTO evenements (titre, date_debut, type, lien) VALUES (?, ?, 'ogec', ?)").bind(titre, date, lien).run()
      await effacerConversation(env, m.telephone)
      await texte(c, m.telephone, `C'est dans l'agenda : « ${titre} », le ${date.split('-').reverse().join('/')}. ${c.origine}/agenda`)
      return
    }

    brouillon.texte = [brouillon.texte, corps].filter(Boolean).join('\n')

    if (m.role === 'ogec' && !brouillon.medias.length && !brouillon.question_posee) {
      brouillon.question_posee = true
      await ecrireConversation(env, m.telephone, 'attente_type', brouillon)
      await boutons(c, m.telephone, 'Merci ! Est-ce une nouvelle à publier ou un événement pour l\'agenda ?', [['type:nouvelle', 'Une nouvelle'], ['type:evenement', 'Un événement']])
      return
    }
    if (!brouillon.medias.length && !brouillon.question_posee) {
      brouillon.question_posee = true
      await ecrireConversation(env, m.telephone, 'attente_classe', brouillon)
      await demanderClasse(env, c, m.telephone, 'Bien reçu. Pour quelle classe ?', true)
      return
    }
    await ecrireConversation(env, m.telephone, conv?.etape ?? 'attente_classe', brouillon)
    return
  }

  if (msg.type === 'interactive') {
    const id: string = msg.interactive.list_reply?.id ?? msg.interactive.button_reply?.id ?? ''

    if (id === 'type:nouvelle') {
      brouillon.type = 'nouvelle'
      await ecrireConversation(env, m.telephone, 'attente_classe', brouillon)
      await demanderClasse(env, c, m.telephone, 'Pour quelle classe ?', true)
      return
    }
    if (id === 'type:evenement') {
      brouillon.type = 'evenement'
      await ecrireConversation(env, m.telephone, 'ogec_date', brouillon)
      await texte(c, m.telephone, 'Quelle est la date de l\'événement ? (ex. 12/12/2026)')
      return
    }
    if (id.startsWith('classe:')) {
      if (!conv) { await texte(c, m.telephone, 'Envoyez-moi d\'abord vos photos et une petite phrase.'); return }
      const slug = id.slice(7)
      brouillon.classe = slug === 'ecole' ? null : slug
      await ecrireConversation(env, m.telephone, 'attente_visibilite', brouillon)
      if (brouillon.medias.length) await demanderVisibilite(c, m.telephone)
      else await publier(env, c, m, brouillon, 'public')
      return
    }
    if (id.startsWith('vis:')) {
      if (!conv) return
      await publier(env, c, m, brouillon, id === 'vis:familles' ? 'familles' : 'public')
      return
    }
    if (id.startsWith('retirer:')) {
      const articleId = Number(id.slice(8))
      const r = await env.DB.prepare("UPDATE articles SET statut = 'retire' WHERE id = ? AND (auteur_telephone = ? OR ? = 'direction')")
        .bind(articleId, m.telephone, m.role).run()
      await texte(c, m.telephone, r.meta.changes ? "C'est fait : l'article est retiré du site." : "Je ne trouve pas cet article.")
      return
    }
    if (id.startsWith('modifier:')) {
      await ecrireConversation(env, m.telephone, `modifier:${Number(id.slice(9))}`, { medias: [] })
      await texte(c, m.telephone, 'D\'accord. Envoyez-moi le nouveau texte.')
    }
  }
}

async function publier(env: Env, c: Canal, m: Membre, b: Brouillon, visibilite: 'public' | 'familles') {
  const attente = m.role === 'enseignant' && (await reglage(env, 'validation_direction')) === '1'
  const res = await env.DB.prepare(
    'INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_telephone, auteur_nom) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id',
  ).bind(titreDepuis(b.texte), b.texte ?? '', b.classe ?? null, visibilite, attente ? 'attente' : 'publie', m.telephone, m.nom).first<{ id: number }>()
  const id = res!.id
  for (const [i, cle] of b.medias.entries()) {
    // Version publique : seulement si le floutage l'a produite (voir floutage.ts). Sinon, photos réservées aux familles.
    const publique = await produireVersionPublique(env, cle)
    await env.DB.prepare('INSERT INTO photos (article_id, cle_originale, cle_publique, ordre) VALUES (?, ?, ?, ?)').bind(id, cle, publique, i).run()
  }
  await effacerConversation(env, m.telephone)

  if (attente) {
    await texte(c, m.telephone, "Merci ! L'article sera en ligne dès que la direction l'aura validé.")
    const { results } = await env.DB.prepare("SELECT telephone FROM membres WHERE role = 'direction'").all<{ telephone: string }>()
    for (const d of results) await texte(c, d.telephone, `Nouvel article à valider (${m.nom}) : « ${titreDepuis(b.texte)} ». ${c.origine}/admin/articles`)
    return
  }

  const n = await notifierAbonnes(env, id)
  const qui = b.classe ? `des ${b.classe.toUpperCase()}` : "de l'école"
  await boutons(c, m.telephone,
    `C'est en ligne ! ${c.origine}/articles/${id}\n${n ? `Les familles ${qui} abonnées ont reçu une notification (${n}).` : 'Aucune famille abonnée pour l\'instant.'}`,
    [[`modifier:${id}`, 'Modifier le texte'], [`retirer:${id}`, "Retirer l'article"]])
}

// ---------- Parcours « absence » (parents) ----------

async function parcoursParent(env: Env, c: Canal, tel: string, msg: any) {
  const conv = await lireConversation(env, tel)

  if (msg.type === 'interactive' && conv?.etape === 'absence_classe') {
    const slug = (msg.interactive.list_reply?.id ?? '').replace('classe:', '')
    const message = conv.brouillon.texte ?? ''
    await env.DB.prepare('INSERT INTO absences (telephone_parent, message, classe_slug) VALUES (?, ?, ?)').bind(tel, message, slug).run()
    const { results } = await env.DB.prepare(
      "SELECT telephone FROM membres WHERE recoit_absences = 1 OR (role = 'enseignant' AND classe_slug = ?)",
    ).bind(slug).all<{ telephone: string }>()
    // NB : hors fenêtre de 24 h, Meta impose un modèle de message validé (« absence_signalee »).
    for (const r of results) await texte(c, r.telephone, `Absence signalée (${slug.toUpperCase()}) : « ${message} »`)
    await effacerConversation(env, tel)
    await texte(c, tel, "Merci, c'est transmis à l'enseignante et à la direction.")
    return
  }

  if (msg.type === 'text') {
    await ecrireConversation(env, tel, 'absence_classe', { texte: msg.text.body, medias: [] })
    await demanderClasse(env, c, tel, 'Bonjour ! Pour signaler une absence : dans quelle classe est votre enfant ?', false)
    return
  }

  if (msg.type === 'image') {
    await texte(c, tel, 'Bonjour ! Ce numéro sert à signaler une absence : écrivez-moi un petit message (prénom de l\'enfant et motif).')
  }
}

// ---------- Point d'entrée commun (webhook et simulateur) ----------

export async function traiterMessage(env: Env, c: Canal, msg: any) {
  const m = await env.DB.prepare('SELECT * FROM membres WHERE telephone = ?').bind(msg.from).first<Membre>()
  if (m) await parcoursMembre(env, c, m, msg)
  else await parcoursParent(env, c, msg.from, msg)
}

// ---------- Webhook Meta ----------

async function signatureValide(env: Env, corps: string, entete: string | null) {
  if (!entete?.startsWith('sha256=') || !env.WHATSAPP_APP_SECRET) return false
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.WHATSAPP_APP_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(corps))
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
  return hex === entete.slice(7)
}

export function verifierWebhook(env: Env, url: URL) {
  const ok = url.searchParams.get('hub.mode') === 'subscribe' && !!env.WHATSAPP_VERIFY_TOKEN && url.searchParams.get('hub.verify_token') === env.WHATSAPP_VERIFY_TOKEN
  return ok ? new Response(url.searchParams.get('hub.challenge') ?? '') : new Response('Refusé', { status: 403 })
}

export async function recevoirWebhook(env: Env, req: Request, ctx: { waitUntil(p: Promise<unknown>): void }) {
  const corps = await req.text()
  if (!(await signatureValide(env, corps, req.headers.get('x-hub-signature-256')))) return new Response('Signature invalide', { status: 401 })
  const canal = canalMeta(env, new URL(req.url).origin)
  const data = JSON.parse(corps)
  const messages: any[] = data.entry?.flatMap((e: any) => e.changes?.flatMap((ch: any) => ch.value?.messages ?? []) ?? []) ?? []
  // On répond tout de suite à Meta, le traitement continue en arrière-plan.
  ctx.waitUntil((async () => {
    for (const msg of messages) {
      try { await traiterMessage(env, canal, msg) } catch (e) { console.error('Erreur de traitement', e) }
    }
  })())
  return new Response('ok')
}
