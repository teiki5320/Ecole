import type { Env } from './types'

/**
 * Prévient les familles abonnées qu'un article est en ligne.
 * ENVOI SIMULÉ : chaque envoi est seulement noté dans la table notifications.
 * Plus tard : WhatsApp (modèle de message validé par Meta, ex. « nouvel_article »)
 * ou Web Push (clés VAPID + service worker), selon le canal de l'abonnement.
 */
export async function notifierAbonnes(env: Env, articleId: number): Promise<number> {
  const a = await env.DB.prepare('SELECT classe_slug FROM articles WHERE id = ?').bind(articleId).first<{ classe_slug: string | null }>()
  if (!a) return 0
  const { results } = await env.DB.prepare(
    'SELECT id, canal FROM abonnements WHERE actif = 1 AND (classe_slug IS NULL OR classe_slug = ? OR ? IS NULL)',
  ).bind(a.classe_slug, a.classe_slug).all<{ id: number; canal: string }>()
  const deja = await env.DB.prepare('SELECT COUNT(*) AS n FROM notifications WHERE article_id = ?').bind(articleId).first<{ n: number }>()
  if (deja?.n) return deja.n
  if (results.length) {
    await env.DB.batch(results.map((r) =>
      env.DB.prepare("INSERT INTO notifications (abonnement_id, article_id, canal, statut) VALUES (?, ?, ?, 'simule')").bind(r.id, articleId, r.canal)))
  }
  return results.length
}
