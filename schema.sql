-- Base de données du site de l'école Saint-Joseph de Maché (Cloudflare D1).
-- Toutes les lignes de démonstration portent exemple = 1 :
-- nettoyage-exemples.sql les efface en une commande avant la mise en ligne.

-- Classes de l'école (les 6 classes sont réelles ; les infos enseignant sont des exemples)
CREATE TABLE IF NOT EXISTS classes (
  slug TEXT PRIMARY KEY,          -- ex. 'cp-ce1'
  nom TEXT NOT NULL,              -- ex. 'CP-CE1'
  sous_titre TEXT,                -- ex. 'Premières lectures'
  couleur TEXT NOT NULL,          -- couleur pastel de la carte
  ordre INTEGER NOT NULL,
  intro TEXT,                     -- phrase d'accueil de la page de la classe
  enseignant TEXT,                -- ex. 'Mme Martin'
  nb_eleves INTEGER,
  salle TEXT,
  mot TEXT,                       -- « Le mot de l'enseignante »
  code_familles TEXT              -- code d'accès aux albums des familles
);

-- Personnes autorisées à publier (par leur numéro WhatsApp)
CREATE TABLE IF NOT EXISTS membres (
  telephone TEXT PRIMARY KEY,     -- format international sans +, ex. '33612345678'
  nom TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('enseignant', 'direction', 'ogec', 'cantine')),
  classe_slug TEXT REFERENCES classes(slug),
  recoit_absences INTEGER NOT NULL DEFAULT 0,
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Équipe présentée sur la page « L'école »
CREATE TABLE IF NOT EXISTS equipe (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prenom TEXT NOT NULL,
  role TEXT NOT NULL,
  couleur TEXT NOT NULL DEFAULT '#CFE0F2',
  ordre INTEGER NOT NULL DEFAULT 0,
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Articles publiés (ou en attente de validation)
CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titre TEXT NOT NULL,
  texte TEXT NOT NULL,
  classe_slug TEXT REFERENCES classes(slug),   -- NULL = toute l'école
  visibilite TEXT NOT NULL CHECK (visibilite IN ('public', 'familles')),
  statut TEXT NOT NULL DEFAULT 'publie' CHECK (statut IN ('attente', 'publie', 'retire')),
  auteur_telephone TEXT,
  auteur_nom TEXT,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  exemple INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  article_id INTEGER NOT NULL REFERENCES articles(id),
  cle_originale TEXT NOT NULL,    -- clé R2 de la photo nette (familles)
  cle_publique TEXT,              -- clé R2 de la version floutée (NULL tant que non traitée)
  ordre INTEGER NOT NULL DEFAULT 0,
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Agenda (école, classes, OGEC, vacances)
CREATE TABLE IF NOT EXISTS evenements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titre TEXT NOT NULL,
  date_debut TEXT NOT NULL,       -- 'AAAA-MM-JJ'
  date_fin TEXT,
  type TEXT NOT NULL CHECK (type IN ('classe', 'ecole', 'ogec', 'vacances')),
  classe_slug TEXT REFERENCES classes(slug),
  lieu TEXT,
  horaire TEXT,                   -- ex. 'matin', '14 h – 18 h'
  lien TEXT,                      -- ex. billetterie HelloAsso
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Absences signalées par les parents
CREATE TABLE IF NOT EXISTS absences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telephone_parent TEXT NOT NULL,
  message TEXT NOT NULL,
  classe_slug TEXT REFERENCES classes(slug),
  recue_le TEXT NOT NULL DEFAULT (datetime('now')),
  exemple INTEGER NOT NULL DEFAULT 0
);

-- État de chaque conversation WhatsApp en cours
CREATE TABLE IF NOT EXISTS conversations (
  telephone TEXT PRIMARY KEY,
  etape TEXT NOT NULL,
  brouillon TEXT NOT NULL,        -- JSON : texte, médias, classe
  maj_le TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Historique du simulateur WhatsApp (/admin/simulateur)
CREATE TABLE IF NOT EXISTS simulateur_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telephone TEXT NOT NULL,
  sens TEXT NOT NULL CHECK (sens IN ('entrant', 'sortant')),
  contenu TEXT NOT NULL,          -- JSON du message (format API WhatsApp)
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Bandeau d'alerte (une seule ligne active à la fois)
CREATE TABLE IF NOT EXISTS alertes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  texte TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Textes modifiables du site (présentation, horaires, tarifs…)
CREATE TABLE IF NOT EXISTS contenus (
  cle TEXT PRIMARY KEY,
  titre TEXT NOT NULL,
  texte TEXT NOT NULL,            -- mise en forme simple : « ## titre », « - liste », ligne vide = paragraphe
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Documents : rentrée (fournitures, règlement, fiche d'urgence) et « Pour s'entraîner »
CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  categorie TEXT NOT NULL CHECK (categorie IN ('rentree', 'entrainement')),
  classe_slug TEXT REFERENCES classes(slug),
  titre TEXT NOT NULL,
  description TEXT,
  contenu TEXT NOT NULL,          -- même mise en forme simple que contenus
  ordre INTEGER NOT NULL DEFAULT 0,
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Questions fréquentes (aide « Pose ta question »)
CREATE TABLE IF NOT EXISTS faq (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  reponse TEXT NOT NULL,
  mots_cles TEXT NOT NULL DEFAULT '',
  ordre INTEGER NOT NULL DEFAULT 0,
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Bénévoles de l'OGEC
CREATE TABLE IF NOT EXISTS creneaux (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titre TEXT NOT NULL,
  date TEXT NOT NULL,             -- 'AAAA-MM-JJ'
  horaire TEXT NOT NULL,
  places INTEGER NOT NULL DEFAULT 4,
  exemple INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS benevoles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  creneau_id INTEGER NOT NULL REFERENCES creneaux(id),
  nom TEXT NOT NULL,
  contact TEXT NOT NULL,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Pré-inscriptions
CREATE TABLE IF NOT EXISTS preinscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  enfant_prenom TEXT NOT NULL,
  enfant_nom TEXT NOT NULL,
  date_naissance TEXT,
  classe_souhaitee TEXT,
  rentree TEXT,                   -- ex. 'Septembre 2027'
  parent_nom TEXT NOT NULL,
  telephone TEXT,
  email TEXT,
  visite INTEGER NOT NULL DEFAULT 0,
  message TEXT,
  statut TEXT NOT NULL DEFAULT 'nouvelle' CHECK (statut IN ('nouvelle', 'contactee', 'inscrite')),
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Messages du formulaire de contact
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nom TEXT NOT NULL,
  contact TEXT NOT NULL,
  sujet TEXT,
  message TEXT NOT NULL,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  exemple INTEGER NOT NULL DEFAULT 0
);

-- « Recevoir les nouvelles de ma classe »
CREATE TABLE IF NOT EXISTS abonnements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  classe_slug TEXT REFERENCES classes(slug),   -- NULL = toute l'école
  canal TEXT NOT NULL CHECK (canal IN ('whatsapp', 'email', 'push')),
  contact TEXT NOT NULL,
  actif INTEGER NOT NULL DEFAULT 1,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Journal des notifications (envoi simulé pour l'instant)
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  abonnement_id INTEGER NOT NULL REFERENCES abonnements(id),
  article_id INTEGER NOT NULL REFERENCES articles(id),
  canal TEXT NOT NULL,
  statut TEXT NOT NULL DEFAULT 'simule',
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  exemple INTEGER NOT NULL DEFAULT 0
);

-- Réglages simples (ex. validation des articles par la direction)
CREATE TABLE IF NOT EXISTS reglages (
  cle TEXT PRIMARY KEY,
  valeur TEXT NOT NULL
);

INSERT OR IGNORE INTO classes (slug, nom, sous_titre, couleur, ordre) VALUES
  ('ps-ms',   'PS-MS',   'Petits & moyens',          '#F7E6B5', 1),
  ('ms-gs',   'MS-GS',   'Moyens & grands',          '#F6D5D0', 2),
  ('cp-ce1',  'CP-CE1',  'Premières lectures',       '#CFE0F2', 3),
  ('ce1-ce2', 'CE1-CE2', 'Écrire & compter',         '#CFE3D4', 4),
  ('ce2-cm1', 'CE2-CM1', 'Explorer le monde',        '#DCD3F0', 5),
  ('cm2',     'CM2',     'En route pour le collège', '#F3DCC4', 6);

INSERT OR IGNORE INTO reglages (cle, valeur) VALUES ('validation_direction', '0');
