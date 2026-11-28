import type { Env } from './types'

/**
 * Produit la version publique (visages floutés) d'une photo et renvoie sa clé R2.
 *
 * EMPLACEMENT PRÉVU POUR LE FLOUTAGE DES VISAGES — pas encore branché.
 * Pistes : Cloudflare Images + un Worker de détection, ou un service externe
 * (ex. API de détection de visages), puis écriture du résultat sous `publiques/<uuid>.jpg`.
 *
 * Tant que rien n'est branché, la fonction renvoie null : la photo reste réservée
 * aux familles (aucune photo nette n'est jamais montrée au public).
 * Exception : les images d'exemple (illustrations sans personne) ont une version
 * « floutée » générée, pour montrer le fonctionnement.
 */
export async function produireVersionPublique(_env: Env, cleOriginale: string): Promise<string | null> {
  if (cleOriginale.startsWith('exemples/')) return cleOriginale.replace(/\.svg$/, '.flou.svg')
  // TODO floutage : télécharger l'original depuis env.PHOTOS, flouter les visages, enregistrer la copie.
  return null
}
