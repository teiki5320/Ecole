export type Env = {
  DB: D1Database
  PHOTOS: R2Bucket
  NOM_ECOLE: string
  CLICETMIAM_CODE: string
  WHATSAPP_PHONE_NUMBER_ID: string
  WHATSAPP_TOKEN: string
  WHATSAPP_VERIFY_TOKEN: string
  WHATSAPP_APP_SECRET: string
}

export type Classe = {
  slug: string
  nom: string
  sous_titre: string | null
  couleur: string
  ordre: number
}

export type Article = {
  id: number
  titre: string
  texte: string
  classe_slug: string | null
  classe_nom?: string | null
  visibilite: 'public' | 'familles'
  cree_le: string
  photo?: string | null
  nb_photos?: number
}

export type Evenement = {
  id: number
  titre: string
  date_debut: string
  date_fin: string | null
  type: 'classe' | 'ecole' | 'ogec' | 'vacances'
  classe_slug: string | null
  lieu: string | null
  lien: string | null
}
