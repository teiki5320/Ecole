import type { Article, Classe, Env, Evenement, Faq } from './types'

// ---------- Dates ----------

export const aujourdhui = () => new Date().toISOString().slice(0, 10)

// Début de l'année scolaire en cours (1er septembre)
export const debutAnneeScolaire = (iso = aujourdhui()) => {
  const [a, m] = iso.split('-').map(Number)
  return `${m >= 9 ? a : a - 1}-09-01`
}

export const anneeScolaire = (iso: string) => {
  const debut = Number(debutAnneeScolaire(iso).slice(0, 4))
  return `${debut}-${debut + 1}`
}

// ---------- Lectures fréquentes ----------

export const alerteActive = async (env: Env) =>
  (await env.DB.prepare('SELECT texte FROM alertes WHERE active = 1 ORDER BY id DESC LIMIT 1').first<{ texte: string }>())?.texte ?? null

export const toutesClasses = async (env: Env) =>
  (await env.DB.prepare('SELECT * FROM classes ORDER BY ordre').all<Classe>()).results

export const reglage = async (env: Env, cle: string) =>
  (await env.DB.prepare('SELECT valeur FROM reglages WHERE cle = ?').bind(cle).first<{ valeur: string }>())?.valeur ?? null

export type Contenu = { cle: string; titre: string; texte: string }
export const contenus = async (env: Env, ...cles: string[]) => {
  const { results } = await env.DB.prepare(`SELECT cle, titre, texte FROM contenus WHERE cle IN (${cles.map(() => '?').join(',')})`)
    .bind(...cles).all<Contenu>()
  return Object.fromEntries(results.map((c) => [c.cle, c])) as Record<string, Contenu | undefined>
}

// Photo de couverture d'une carte : seulement une version publique (floutée) d'un article public.
export const ARTICLES_SQL = `
  SELECT a.*, c.nom AS classe_nom,
    CASE WHEN a.visibilite = 'public' THEN
      (SELECT p.cle_publique FROM photos p WHERE p.article_id = a.id AND p.cle_publique IS NOT NULL ORDER BY p.ordre LIMIT 1)
    END AS photo,
    (SELECT COUNT(*) FROM photos p WHERE p.article_id = a.id) AS nb_photos
  FROM articles a LEFT JOIN classes c ON c.slug = a.classe_slug
  WHERE a.statut = 'publie'`

export const articles = async (env: Env, o: { classe?: string | null; depuis?: string; avant?: string; limite?: number } = {}) => {
  const conds: string[] = []
  const vals: unknown[] = []
  if (o.classe === 'ecole') conds.push('a.classe_slug IS NULL')
  else if (o.classe) { conds.push('a.classe_slug = ?'); vals.push(o.classe) }
  if (o.depuis) { conds.push('a.cree_le >= ?'); vals.push(o.depuis) }
  if (o.avant) { conds.push('a.cree_le < ?'); vals.push(o.avant) }
  const sql = `${ARTICLES_SQL}${conds.map((c) => ` AND ${c}`).join('')} ORDER BY a.cree_le DESC LIMIT ${o.limite ?? 60}`
  return (await env.DB.prepare(sql).bind(...vals).all<Article>()).results
}

export const evenementsAVenir = async (env: Env, limite = 6, classe?: string) => {
  const sql = classe
    ? "SELECT * FROM evenements WHERE (classe_slug = ? OR type IN ('ecole','vacances')) AND COALESCE(date_fin, date_debut) >= date('now') ORDER BY date_debut LIMIT ?"
    : "SELECT * FROM evenements WHERE COALESCE(date_fin, date_debut) >= date('now') ORDER BY date_debut LIMIT ?"
  const st = env.DB.prepare(sql)
  return (await (classe ? st.bind(classe, limite) : st.bind(limite)).all<Evenement>()).results
}

// ---------- Aide « Pose ta question » ----------

const normaliser = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ')
const VIDES = new Set(['le', 'la', 'les', 'de', 'des', 'du', 'un', 'une', 'et', 'a', 'au', 'aux', 'en', 'est', 'ce', 'que', 'qui', 'quoi',
  'quel', 'quelle', 'quels', 'quelles', 'pour', 'mon', 'ma', 'mes', 'je', 'on', 'il', 'elle', 'y', 't', 'l', 'd', 'comment', 'ou', 'quand',
  'faut', 'il', 'peut', 'on', 'se', 'sur', 'dans', 'avec', 'pas', 'ne', 'votre', 'vos', 'nous', 'vous', 'son', 'sa', 'ses', 'enfant'])

export const motsDe = (t: string) => normaliser(t).split(/\s+/).filter((m) => m.length > 1 && !VIDES.has(m))

export async function chercherFaq(env: Env, question: string, limite = 3) {
  const mots = motsDe(question)
  if (!mots.length) return []
  const { results } = await env.DB.prepare('SELECT id, question, reponse, mots_cles FROM faq ORDER BY ordre').all<Faq>()
  const proche = (a: string, b: string) => a === b || (a.length > 3 && b.length > 3 && (a.startsWith(b.slice(0, 4)) || b.startsWith(a.slice(0, 4))))
  const score = (texte: string, poids: number) => {
    const mt = motsDe(texte)
    return mots.reduce((s, m) => s + (mt.some((x) => proche(x, m)) ? poids : 0), 0)
  }
  return results
    .map((f) => ({ ...f, score: score(f.mots_cles, 3) + score(f.question, 2) + score(f.reponse, 1) }))
    .filter((f) => f.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, limite)
}
