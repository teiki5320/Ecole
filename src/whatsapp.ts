import type { Env } from './types'

const GRAPH = 'https://graph.facebook.com/v21.0'

type Brouillon = { texte?: string; medias: string[]; classe?: string | null; question_posee?: boolean }
type Membre = { telephone: string; nom: string; role: string; classe_slug: string | null }

// ---------- Envoi de messages ----------

async function envoyer(env: Env, payload: Record<string, unknown>) {
  const r = await fetch(`${GRAPH}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', ...payload }),
  })
  if (!r.ok) console.error('Envoi WhatsApp refusé', r.status, await r.text())
}

const texte = (env: Env, to: string, body: string) => envoyer(env, { to, type: 'text', text: { body } })

async function demanderClasse(env: Env, to: string, question: string, avecToute: boolean) {
  const { results } = await env.DB.prepare('SELECT slug, nom FROM classes ORDER BY ordre').all<{ slug: string; nom: string }>()
  const rows = results.map((c) => ({ id: `classe:${c.slug}`, title: c.nom }))
  if (avecToute) rows.push({ id: 'classe:ecole', title: "Toute l'école" })
  await envoyer(env, {
    to, type: 'interactive',
    interactive: { type: 'list', body: { text: question }, action: { button: 'Choisir', sections: [{ title: 'Classes', rows }] } },
  })
}

async function demanderVisibilite(env: Env, to: string) {
  await envoyer(env, {
    to, type: 'interactive',
    interactive: {
      type: 'button', body: { text: 'Qui peut voir ces photos ?' },
      action: { buttons: [
        { type: 'reply', reply: { id: 'vis:public', title: 'Tout le monde' } },
        { type: 'reply', reply: { id: 'vis:familles', title: 'Les familles' } },
      ] },
    },
  })
}

// ---------- Médias ----------

async function telechargerMedia(env: Env, mediaId: string): Promise<string> {
  const info = await fetch(`${GRAPH}/${mediaId}`, { headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}` } })
  const { url, mime_type } = (await info.json()) as { url: string; mime_type: string }
  const fichier = await fetch(url, { headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}` } })
  const ext = mime_type.includes('png') ? 'png' : 'jpg'
  const cle = `originales/${crypto.randomUUID()}.${ext}`
  await env.PHOTOS.put(cle, fichier.body, { httpMetadata: { contentType: mime_type } })
  return cle
}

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

const titreDepuis = (t?: string) => {
  const premiere = (t || '').split(/[.!?\n]/)[0].trim()
  if (!premiere) return 'Les nouvelles de la classe'
  return premiere.length > 70 ? premiere.slice(0, 67) + '…' : premiere
}

// ---------- Parcours « publier » (membres de l'équipe) ----------

async function parcoursMembre(env: Env, m: Membre, msg: any, origine: string) {
  const conv = await lireConversation(env, m.telephone)
  const brouillon: Brouillon = conv?.brouillon ?? { medias: [] }

  if (msg.type === 'image') {
    brouillon.medias.push(await telechargerMedia(env, msg.image.id))
    if (msg.image.caption) brouillon.texte = msg.image.caption
    if (!brouillon.question_posee) {
      brouillon.question_posee = true
      await ecrireConversation(env, m.telephone, 'attente_classe', brouillon)
      await demanderClasse(env, m.telephone, 'Merci ! Pour quelle classe ?', true)
    } else {
      await ecrireConversation(env, m.telephone, conv?.etape ?? 'attente_classe', brouillon)
    }
    return
  }

  if (msg.type === 'text') {
    brouillon.texte = [brouillon.texte, msg.text.body].filter(Boolean).join('\n')
    if (!brouillon.medias.length && !brouillon.question_posee) {
      brouillon.question_posee = true
      await ecrireConversation(env, m.telephone, 'attente_classe', brouillon)
      await demanderClasse(env, m.telephone, 'Bien reçu. Pour quelle classe ?', true)
      return
    }
    await ecrireConversation(env, m.telephone, conv?.etape ?? 'attente_classe', brouillon)
    return
  }

  if (msg.type === 'interactive') {
    const id: string = msg.interactive.list_reply?.id ?? msg.interactive.button_reply?.id ?? ''

    if (id.startsWith('classe:')) {
      const slug = id.slice(7)
      brouillon.classe = slug === 'ecole' ? null : slug
      await ecrireConversation(env, m.telephone, 'attente_visibilite', brouillon)
      if (brouillon.medias.length) await demanderVisibilite(env, m.telephone)
      else await publier(env, m, brouillon, 'public', origine)
      return
    }
    if (id.startsWith('vis:')) {
      await publier(env, m, brouillon, id === 'vis:familles' ? 'familles' : 'public', origine)
      return
    }
    if (id.startsWith('retirer:')) {
      await env.DB.prepare("UPDATE articles SET statut = 'retire' WHERE id = ? AND auteur_telephone = ?").bind(Number(id.slice(8)), m.telephone).run()
      await texte(env, m.telephone, "C'est fait : l'article est retiré du site.")
    }
  }
}

async function publier(env: Env, m: Membre, b: Brouillon, visibilite: 'public' | 'familles', origine: string) {
  const res = await env.DB.prepare(
    'INSERT INTO articles (titre, texte, classe_slug, visibilite, auteur_telephone) VALUES (?, ?, ?, ?, ?) RETURNING id',
  ).bind(titreDepuis(b.texte), b.texte ?? '', b.classe ?? null, visibilite, m.telephone).first<{ id: number }>()
  const id = res!.id
  // cle_publique reste vide tant que le floutage n'est pas branché (étape suivante) :
  // d'ici là, aucune photo n'est montrée au public, seulement aux familles avec le code.
  for (const [i, cle] of b.medias.entries()) {
    await env.DB.prepare('INSERT INTO photos (article_id, cle_originale, ordre) VALUES (?, ?, ?)').bind(id, cle, i).run()
  }
  await effacerConversation(env, m.telephone)
  await envoyer(env, {
    to: m.telephone, type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: `C'est en ligne ! ${origine}/articles/${id}` },
      action: { buttons: [{ type: 'reply', reply: { id: `retirer:${id}`, title: "Retirer l'article" } }] },
    },
  })
}

// ---------- Parcours « absence » (parents) ----------

async function parcoursParent(env: Env, tel: string, msg: any) {
  const conv = await lireConversation(env, tel)

  if (msg.type === 'interactive' && conv?.etape === 'absence_classe') {
    const slug = (msg.interactive.list_reply?.id ?? '').replace('classe:', '')
    const message = conv.brouillon.texte ?? ''
    await env.DB.prepare('INSERT INTO absences (telephone_parent, message, classe_slug) VALUES (?, ?, ?)').bind(tel, message, slug).run()
    const { results } = await env.DB.prepare(
      "SELECT telephone FROM membres WHERE recoit_absences = 1 OR (role = 'enseignant' AND classe_slug = ?)",
    ).bind(slug).all<{ telephone: string }>()
    // NB : hors fenêtre de 24 h, Meta impose un modèle de message validé (« absence_signalee »).
    for (const r of results) await texte(env, r.telephone, `Absence signalée (${slug.toUpperCase()}) : « ${message} »`)
    await effacerConversation(env, tel)
    await texte(env, tel, "Merci, c'est transmis à l'enseignante et à la direction.")
    return
  }

  if (msg.type === 'text') {
    await ecrireConversation(env, tel, 'absence_classe', { texte: msg.text.body, medias: [] })
    await demanderClasse(env, tel, 'Bonjour ! Dans quelle classe est votre enfant ?', false)
  }
}

// ---------- Webhook ----------

async function signatureValide(env: Env, corps: string, entete: string | null) {
  if (!entete?.startsWith('sha256=')) return false
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.WHATSAPP_APP_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(corps))
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
  return hex === entete.slice(7)
}

export function verifierWebhook(env: Env, url: URL) {
  const ok = url.searchParams.get('hub.mode') === 'subscribe' && url.searchParams.get('hub.verify_token') === env.WHATSAPP_VERIFY_TOKEN
  return ok ? new Response(url.searchParams.get('hub.challenge') ?? '') : new Response('Refusé', { status: 403 })
}

export async function recevoirWebhook(env: Env, req: Request, ctx: { waitUntil(p: Promise<unknown>): void }) {
  const corps = await req.text()
  if (!(await signatureValide(env, corps, req.headers.get('x-hub-signature-256')))) return new Response('Signature invalide', { status: 401 })
  const origine = new URL(req.url).origin
  const data = JSON.parse(corps)
  const messages: any[] = data.entry?.flatMap((e: any) => e.changes?.flatMap((c: any) => c.value?.messages ?? []) ?? []) ?? []
  // On répond tout de suite à Meta, le traitement continue en arrière-plan.
  ctx.waitUntil((async () => {
    for (const msg of messages) {
      try {
        const m = await env.DB.prepare('SELECT * FROM membres WHERE telephone = ?').bind(msg.from).first<Membre>()
        if (m) await parcoursMembre(env, m, msg, origine)
        else await parcoursParent(env, msg.from, msg)
      } catch (e) {
        console.error('Erreur de traitement', e)
      }
    }
  })())
  return new Response('ok')
}
