export type Env = {
  DB: D1Database
  PHOTOS: R2Bucket
  NOM_ECOLE: string
  CLICETMIAM_CODE: string
  WHATSAPP_PHONE_NUMBER_ID: string
  WHATSAPP_TOKEN: string
  WHATSAPP_VERIFY_TOKEN: string
  WHATSAPP_APP_SECRET: string
  ADMIN_MOT_DE_PASSE?: string
}

export type Classe = {
  slug: string
  nom: string
  sous_titre: string | null
  couleur: string
  ordre: number
  intro: string | null
  enseignant: string | null
  nb_eleves: number | null
  salle: string | null
  mot: string | null
  code_familles: string | null
}

export type Article = {
  id: number
  titre: string
  texte: string
  classe_slug: string | null
  classe_nom?: string | null
  visibilite: 'public' | 'familles'
  statut: 'attente' | 'publie' | 'retire'
  auteur_nom: string | null
  auteur_telephone: string | null
  cree_le: string
  photo?: string | null
  nb_photos?: number
  exemple?: number
}

export type Evenement = {
  id: number
  titre: string
  date_debut: string
  date_fin: string | null
  type: 'classe' | 'ecole' | 'ogec' | 'vacances'
  classe_slug: string | null
  lieu: string | null
  horaire: string | null
  lien: string | null
  exemple?: number
}

export type Membre = {
  telephone: string
  nom: string
  role: 'enseignant' | 'direction' | 'ogec' | 'cantine'
  classe_slug: string | null
  recoit_absences: number
}

export type Document = {
  id: number
  categorie: 'rentree' | 'entrainement'
  classe_slug: string | null
  titre: string
  description: string | null
  contenu: string
  ordre: number
}

export type Faq = { id: number; question: string; reponse: string; mots_cles: string }

export type Creneau = { id: number; titre: string; date: string; horaire: string; places: number; inscrits?: number }

import type { Context, Hono } from 'hono'
export type App = Hono<{ Bindings: Env }>
export type Ctx = Context<{ Bindings: Env }>
