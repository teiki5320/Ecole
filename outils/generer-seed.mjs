// Génère seed.sql (contenus d'exemple, tous marqués exemple = 1).
// Utilisation : node outils/generer-seed.mjs   puis   npm run db:seed
// Noms, prénoms, numéros et codes sont fictifs. Seules l'adresse et le téléphone de l'école sont réels.
import { writeFileSync } from 'node:fs'

const q = (v) => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`)
const out = []
const sql = (s) => out.push(s)
const insert = (table, ligne) => sql(`INSERT INTO ${table} (${Object.keys(ligne).join(', ')}) VALUES (${Object.values(ligne).map(q).join(', ')});`)

sql(`-- CONTENUS D'EXEMPLE — généré par outils/generer-seed.mjs, ne pas modifier à la main.
-- Tout est marqué exemple = 1 : « npm run db:clean-exemples » efface tout en une commande.
-- Le fichier commence par effacer les anciens exemples : on peut le relancer sans doublon.
`)
sql(Object.entries({ notifications: '', benevoles: '', photos: '' }).map(([t]) => `DELETE FROM ${t} WHERE exemple = 1;`).join('\n'))
sql(`DELETE FROM photos WHERE article_id IN (SELECT id FROM articles WHERE exemple = 1);
DELETE FROM notifications WHERE article_id IN (SELECT id FROM articles WHERE exemple = 1);
DELETE FROM articles WHERE exemple = 1;
DELETE FROM benevoles WHERE creneau_id IN (SELECT id FROM creneaux WHERE exemple = 1);
${['creneaux', 'evenements', 'membres', 'equipe', 'absences', 'alertes', 'contenus', 'documents', 'faq', 'preinscriptions', 'messages', 'abonnements'].map((t) => `DELETE FROM ${t} WHERE exemple = 1;`).join('\n')}
`)

// ---------- Classes (infos d'exemple sur les 6 vraies classes) ----------
const classes = [
  ['ps-ms', 'Mme Claire Rousseau', 24, 'Salle des Coquelicots', 'COQUELICOT', "Bienvenue chez les petits et les moyens ! On découvre l'école en douceur : jeux, chansons, peinture et beaucoup de câlins.", 'Pensez à mettre un change complet dans le sac de votre enfant, marqué à son nom. Merci !'],
  ['ms-gs', 'Mme Élodie Garnier', 25, 'Salle des Étoiles', 'ETOILE', 'Chez les moyens et les grands, on apprend à écrire son prénom, à compter et à grandir ensemble.', "Vendredi, on fête l'automne : chaque enfant peut apporter une feuille ou un marron trouvé en promenade."],
  ['cp-ce1', 'Mme Sophie Martin', 22, 'Salle Bleue', 'CANARD', "L'année des premières lectures ! Retrouvez ici les nouvelles de la classe, les photos et les petits mots de l'enseignante.", 'Pensez à apporter des bottes pour la sortie de jeudi. Merci !'],
  ['ce1-ce2', 'M. Thomas Bernard', 24, 'Salle Verte', 'CRAYON', 'Écrire, compter, chercher, expérimenter : en CE1-CE2, on devient des élèves autonomes.', 'Les séances de piscine reprennent en janvier : maillot, bonnet et serviette dans un sac à part.'],
  ['ce2-cm1', 'Mme Julie Lefèvre', 26, 'Salle des Explorateurs', 'GLOBE', "Cette année, nous partons explorer le monde : pays, cultures, sciences et grands projets de classe.", "Le carnet de lecture doit revenir chaque lundi. Merci de le signer après l'avoir regardé avec votre enfant."],
  ['cm2', 'M. Antoine Moreau', 23, 'Salle Orange', 'BOUSSOLE', "Dernière année à Saint-Joseph : on prépare le collège avec méthode, curiosité et beaucoup de projets.", 'Réunion d\'information sur la classe découverte le mardi 12 janvier à 18 h. Venez nombreux !'],
]
for (const [slug, enseignant, nb, salle, code, intro, mot] of classes) {
  sql(`UPDATE classes SET enseignant = ${q(enseignant)}, nb_eleves = ${nb}, salle = ${q(salle)}, code_familles = ${q(code)}, intro = ${q(intro)}, mot = ${q(mot)} WHERE slug = ${q(slug)};`)
}

// ---------- Équipe ----------
;[
  ['Isabelle Fournier', "Cheffe d'établissement", '#F6D5D0', 1], ['Nathalie', 'ASEM en PS-MS', '#F7E6B5', 2], ['Sandrine', 'ASEM en MS-GS', '#F6D5D0', 3],
  ['Karine', 'AESH (accompagnante)', '#CFE3D4', 4], ['Patricia', 'Responsable de la cantine', '#F3DCC4', 5], ['Laëtitia', 'Animatrice au Bilboquet', '#DCD3F0', 6],
  ['Marc', 'Agent d\'entretien', '#CFE0F2', 7],
].forEach(([prenom, role, couleur, ordre]) => insert('equipe', { prenom, role, couleur, ordre, exemple: 1 }))

// ---------- Membres WhatsApp (numéros fictifs 33600000xxx) ----------
;[
  ['33600000101', 'Mme Rousseau', 'enseignant', 'ps-ms', 0], ['33600000102', 'Mme Garnier', 'enseignant', 'ms-gs', 0],
  ['33600000103', 'Mme Martin', 'enseignant', 'cp-ce1', 0], ['33600000104', 'M. Bernard', 'enseignant', 'ce1-ce2', 0],
  ['33600000105', 'Mme Lefèvre', 'enseignant', 'ce2-cm1', 0], ['33600000106', 'M. Moreau', 'enseignant', 'cm2', 0],
  ['33600000100', 'Mme Fournier (direction)', 'direction', null, 1], ['33600000200', 'Bruno Mercier (OGEC)', 'ogec', null, 0],
  ['33600000300', 'Patricia (cantine)', 'cantine', null, 1],
].forEach(([telephone, nom, role, classe_slug, recoit_absences]) => insert('membres', { telephone, nom, role, classe_slug, recoit_absences, exemple: 1 }))

// ---------- Articles et photos d'exemple ----------
// [date, classe (null = toute l'école), visibilité, titre, texte, motif, nombre d'images, auteur]
const articles = [
  // Toute l'école
  ['2026-09-01 17:30', null, 'public', 'Une belle rentrée à Saint-Joseph', "Les 144 élèves ont retrouvé le chemin de l'école sous le soleil. Bienvenue aux nouvelles familles et aux tout-petits qui découvrent la cour pour la première fois !", 'fete', 4, 'Mme Fournier'],
  ['2026-12-18 19:00', null, 'public', 'Le spectacle de Noël', "Chants, danses et une petite pièce de théâtre : les six classes ont enchanté les familles à la salle polyvalente. Un grand merci à l'OGEC pour le goûter !", 'musique', 5, 'Mme Fournier'],
  ['2027-03-19 16:45', null, 'public', 'Carnaval dans les rues de Maché', 'Masques, confettis et musique : le défilé du carnaval a fait le tour du bourg. Bravo aux enfants pour leurs magnifiques costumes fabriqués en classe.', 'carnaval', 6, 'Mme Fournier'],
  // PS-MS
  ['2026-09-24 16:30', 'ps-ms', 'public', 'Nos premiers pas à la bibliothèque', 'Les petits et les moyens sont allés écouter des histoires à la bibliothèque. Chacun a choisi un album à rapporter en classe.', 'livres', 3, 'Mme Rousseau'],
  ['2026-11-12 16:15', 'ps-ms', 'familles', 'Atelier peinture avec les mains', "Rouge, jaune, bleu… et toutes les couleurs mélangées ! Les enfants ont peint une grande fresque de l'automne.", 'musee', 4, 'Mme Rousseau'],
  ['2027-02-04 16:30', 'ps-ms', 'public', 'La galette des rois', 'Nous avons préparé et dégusté une galette. Qui a trouvé la fève ? Deux rois et une reine ont été couronnés.', 'cuisine', 2, 'Mme Rousseau'],
  ['2027-05-27 17:00', 'ps-ms', 'familles', 'Sortie à la ferme', 'Vaches, moutons, poules et petits lapins : une journée inoubliable à la ferme pédagogique.', 'ferme', 6, 'Mme Rousseau'],
  // MS-GS
  ['2026-10-09 16:30', 'ms-gs', 'public', "Promenade d'automne", 'Feuilles, marrons et pommes de pin : nous avons rempli nos paniers pour fabriquer un tableau de la nature.', 'foret', 4, 'Mme Garnier'],
  ['2026-12-15 16:00', 'ms-gs', 'public', 'Cinéma de Noël', 'Séance de cinéma avec un joli dessin animé de Noël, et le retour en car en chantant.', 'neige', 2, 'Mme Garnier'],
  ['2027-03-25 16:30', 'ms-gs', 'familles', 'Les graines poussent !', 'Nous avons semé des haricots et des radis. Chaque matin, on observe et on arrose.', 'jardin', 5, 'Mme Garnier'],
  // CP-CE1
  ['2026-10-08 16:30', 'cp-ce1', 'public', 'Enduro du jeudi', 'Tous les jeudis, on court autour du stade pour préparer le cross. Bravo à tous pour leurs efforts !', 'sport', 3, 'Mme Martin'],
  ['2026-11-14 16:15', 'cp-ce1', 'public', 'Gymnastique', 'Roulades, équilibres et sauts : la salle de sport est devenue un grand parcours.', 'sport', 4, 'Mme Martin'],
  ['2026-11-26 11:30', 'cp-ce1', 'familles', "Sortie au lac d'Apremont", 'Sortie au lac avec les CP ce matin, on a observé les canards !', 'lac', 6, 'Mme Martin'],
  ['2027-04-08 16:30', 'cp-ce1', 'public', 'Nos premiers livres lus en entier', 'Grande fierté : plusieurs élèves ont lu leur premier petit livre en entier, et ils les ont lus aux plus petits.', 'livres', 2, 'Mme Martin'],
  // CE1-CE2
  ['2026-09-29 16:30', 'ce1-ce2', 'public', 'Défi tables de multiplication', 'Chaque vendredi, un petit quiz pour suivre les progrès. Les tables de 2 et de 5 sont déjà bien connues !', 'science', 2, 'M. Bernard'],
  ['2027-01-14 16:45', 'ce1-ce2', 'public', 'C\'est parti pour la piscine', 'Première séance de piscine : on apprend à flotter, à plonger la tête et à se déplacer sans peur.', 'plage', 3, 'M. Bernard'],
  ['2027-04-01 16:30', 'ce1-ce2', 'familles', 'Expériences de sciences', "L'eau, la glace et la vapeur : nous avons fait de vraies expériences avec des tubes et des thermomètres.", 'science', 5, 'M. Bernard'],
  ['2027-06-10 16:30', 'ce1-ce2', 'public', 'Rallye vélo', 'Casques bien attachés : les élèves ont appris les règles de sécurité à vélo sur un parcours dans la cour.', 'velo', 4, 'M. Bernard'],
  // CE2-CM1
  ['2026-10-16 16:30', 'ce2-cm1', 'public', 'Notre classe pourrait être un musée !', 'Après la visite du musée, chaque élève a présenté une œuvre de son choix. Nous avons accroché les reproductions dans le couloir.', 'musee', 4, 'Mme Lefèvre'],
  ['2026-12-10 16:30', 'ce2-cm1', 'public', 'Exposés sur les pays du monde', 'Le Japon, le Sénégal, le Canada et le Pérou étaient à l\'honneur. Bravo pour ces exposés très bien préparés.', 'espace', 3, 'Mme Lefèvre'],
  ['2027-03-04 16:30', 'ce2-cm1', 'familles', 'Le cirque à l\'école', 'Une semaine avec une compagnie de cirque : jonglage, équilibre et acrobaties, avec un spectacle pour finir.', 'cirque', 6, 'Mme Lefèvre'],
  // CM2
  ['2026-11-05 16:30', 'cm2', 'public', 'Visite du collège', 'Cours de sciences, CDI et repas à la cantine : une belle première découverte du collège.', 'livres', 3, 'M. Moreau'],
  ['2027-01-21 16:30', 'cm2', 'public', 'Observation du ciel', 'Avec un astronome amateur, nous avons observé la Lune et appris à reconnaître quelques constellations.', 'espace', 4, 'M. Moreau'],
  ['2027-05-21 18:00', 'cm2', 'familles', 'Classe découverte au bord de la mer', 'Quatre jours de pêche à pied, de char à voile et de veillées. Des souvenirs plein la tête !', 'plage', 6, 'M. Moreau'],
  // Année passée (archives)
  ['2025-12-12 17:00', null, 'public', 'Marché de Noël 2025', "Merci aux familles venues nombreuses au marché de Noël de l'OGEC : les bénéfices ont financé les sorties de l'année.", 'fete', 3, 'Mme Fournier'],
  ['2026-03-20 16:30', 'ce2-cm1', 'public', 'Le potager de printemps', 'Les élèves ont préparé les bacs du potager et planté fraises, salades et capucines.', 'jardin', 3, 'Mme Lefèvre'],
  ['2026-06-28 18:30', null, 'public', 'Kermesse 2026', 'Jeux, chants et tombola sous un grand soleil. Merci aux bénévoles qui ont fait de cette fête une réussite !', 'fete', 5, 'Mme Fournier'],
]
let n = 1
for (const [date, classe, visibilite, titre, texte, motif, nb, auteur] of articles) {
  insert('articles', { titre, texte, classe_slug: classe, visibilite, statut: 'publie', auteur_nom: auteur, cree_le: `${date}:00`, exemple: 1 })
  for (let i = 0; i < nb; i++) {
    const cle = `exemples/${motif}-${n++}.svg`
    sql(`INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), ${q(cle)}, ${q(cle.replace('.svg', '.flou.svg'))}, ${i}, 1);`)
  }
}

// ---------- Agenda 2026-2027 (vacances : zone B, académie de Nantes) ----------
const helloasso = 'https://www.helloasso.com/'
;[
  ['Vacances de la Toussaint', '2026-10-17', '2026-11-01', 'vacances', null, null, null, null],
  ['Vacances de Noël', '2026-12-19', '2027-01-03', 'vacances', null, null, null, null],
  ["Vacances d'hiver", '2027-02-20', '2027-03-07', 'vacances', null, null, null, null],
  ['Vacances de printemps', '2027-04-17', '2027-05-02', 'vacances', null, null, null, null],
  ["Début des vacances d'été", '2027-07-03', null, 'vacances', null, null, null, null],
  ["Assemblée générale de l'OGEC", '2026-10-08', null, 'ogec', null, 'Salle de motricité', '20 h', null],
  ['Marché de Noël', '2026-12-11', null, 'ogec', null, "Cour de l'école", '16 h 30 – 20 h', helloasso],
  ["Loto de l'OGEC", '2027-02-06', null, 'ogec', null, 'Salle polyvalente de Maché', '19 h 30', helloasso],
  ['Kermesse', '2027-06-27', null, 'ogec', null, "Cour de l'école", 'à partir de 11 h', helloasso],
  ['Photo de classe', '2026-10-06', null, 'ecole', null, null, 'matin', null],
  ['Spectacle de Noël', '2026-12-18', null, 'ecole', null, 'Salle polyvalente', '18 h', null],
  ['Portes ouvertes', '2027-01-30', null, 'ecole', null, 'École Saint-Joseph', '10 h – 12 h 30', null],
  ['Carnaval', '2027-03-19', null, 'ecole', null, 'Départ de la cour', '14 h', null],
  ['Sortie à la bibliothèque', '2026-12-04', null, 'classe', 'cp-ce1', 'Bibliothèque de Maché', 'matin', null],
  ['Cinéma de Noël', '2026-12-15', null, 'classe', 'ms-gs', null, 'après-midi', null],
  ['Première séance de piscine', '2027-01-14', null, 'classe', 'ce1-ce2', 'Piscine intercommunale', 'matin', null],
  ['Classe découverte à la mer', '2027-05-18', '2027-05-21', 'classe', 'cm2', 'Bord de mer', null, null],
  ['Sortie à la ferme', '2027-05-27', null, 'classe', 'ps-ms', 'Ferme pédagogique', 'journée', null],
].forEach(([titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien]) =>
  insert('evenements', { titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple: 1 }))

// ---------- Bandeau d'alerte (désactivé) ----------
insert('alertes', { texte: "Exemple : l'école sera exceptionnellement fermée vendredi en raison de la neige.", active: 0, exemple: 1 })

// ---------- Textes du site ----------
const contenus = {
  accueil_intro: ['Accueil', "Bienvenue à l'école Saint-Joseph de Maché. Découvrez nos classes, la vie de l'école et toutes les informations utiles aux familles."],
  portes_ouvertes: ['Portes ouvertes', "Venez visiter les classes et rencontrer l'équipe le samedi 30 janvier 2027, de 10 h à 12 h 30."],
  ecole_presentation: ['Bienvenue à Saint-Joseph', "Nichée au cœur du bourg de Maché, à deux pas du lac d'Apremont, l'école Saint-Joseph accueille les enfants de la Toute Petite Section au CM2 dans six classes.\n\nÉcole catholique sous contrat d'association avec l'État, elle suit les programmes de l'Éducation nationale et fait partie de l'Enseignement catholique de Vendée. Elle est ouverte à toutes les familles, dans le respect des convictions de chacun.\n\nNotre petite taille est une force : chaque enfant est connu de toute l'équipe, les grands prennent soin des petits, et les familles trouvent toujours une porte ouverte."],
  ecole_projet: ['Notre projet éducatif', "## Apprendre avec confiance\nChaque enfant avance à son rythme. Nous valorisons les réussites, l'entraide et le goût de l'effort.\n\n## Grandir ensemble\n- Le respect de soi, des autres et de la nature\n- La coopération entre les classes (tutorat des grands pour les petits)\n- L'ouverture aux autres et au monde\n\n## S'ouvrir au monde\nSorties, rencontres, projets artistiques et sportifs : l'école s'ouvre sur la commune, le lac et bien au-delà.\n\n## Une école catholique ouverte à tous\nTemps d'éveil à la foi et de culture chrétienne, fêtes de l'année, attention portée à chacun."],
  ecole_journee: ['Une journée type', "- 7 h 15 : accueil au Bilboquet (garderie)\n- 8 h 35 : ouverture du portail\n- 8 h 45 : début de la classe\n- 10 h 15 : récréation\n- 12 h : déjeuner à la cantine\n- 13 h 20 : temps calme ou sieste pour les plus petits\n- 15 h 15 : récréation\n- 16 h 30 : sortie des classes ou garderie jusqu'à 19 h"],
  ecole_horaires: ['Horaires', "Lundi, mardi, jeudi et vendredi\n8 h 45 – 12 h et 13 h 30 – 16 h 30\n\nOuverture du portail 10 minutes avant chaque entrée.\n\nPas de classe le mercredi : accueil de loisirs au Bilboquet."],
  cantine_code: ['Code Clic&Miam', 'MACHE85'],
  cantine_allergies: ['Allergies et PAI', "En cas d'allergie ou de régime particulier, un PAI (projet d'accueil individualisé) est mis en place avec la famille, le médecin scolaire et la cantine.\n\nParlez-en à la cheffe d'établissement dès l'inscription."],
  cantine_tarifs: ['Tarifs et inscription', "- Repas régulier : 3,90 €\n- Repas occasionnel : 4,40 €\n- Panier repas (PAI) : 1,50 €\n\nInscription en début d'année auprès de Patricia, responsable de la cantine. Facturation mensuelle."],
  cantine_infos: ['Bon à savoir', "Les repas sont préparés chaque matin par notre prestataire, avec des produits de saison et un repas végétarien par semaine. Les enfants de maternelle sont servis à table, les élémentaires passent au self."],
  ogec_presentation: ["L'OGEC, c'est quoi ?", "L'OGEC (Organisme de gestion de l'enseignement catholique) est l'association de parents bénévoles qui gère l'école : budget, bâtiments, personnel non enseignant, cantine.\n\nIl organise aussi les grandes fêtes de l'année, dont les bénéfices financent les sorties, le matériel et les projets des classes.\n\nPrésident (exemple) : Bruno Mercier. Toutes les bonnes volontés sont les bienvenues !"],
  ogec_dons: ['Soutenir l\'école', "Un don à l'OGEC aide à financer les projets des classes. Il ouvre droit à une réduction d'impôt de 66 % de son montant (un reçu fiscal vous est envoyé)."],
  ogec_dons_lien: ['Lien des dons', helloasso],
  bilboquet_presentation: ['Bienvenue au Bilboquet', "Le Bilboquet est l'accueil périscolaire des enfants de l'école : garderie du matin et du soir, mercredis et une partie des vacances.\n\nJeux, activités manuelles, lecture et grand air : un temps détendu, avec une équipe d'animatrices diplômées. Un goûter est servi le soir."],
  bilboquet_horaires: ['Horaires', "- Matin : 7 h 15 – 8 h 35\n- Soir : 16 h 30 – 19 h\n- Mercredi : 7 h 30 – 18 h 30 (journée ou demi-journée)\n- Vacances : selon le programme"],
  bilboquet_tarifs: ['Tarifs (exemple)', "Tarifs selon le quotient familial, de 0,45 € à 0,90 € la demi-heure. Inscription au plus tard la veille."],
  bilboquet_contact: ['Contact', "Laëtitia, responsable\n06 00 00 00 00 (numéro d'exemple)\nbilboquet@exemple.fr"],
  infos_inscriptions: ['Inscriptions', "Les inscriptions sont possibles toute l'année, dès 2 ans et demi pour la Toute Petite Section.\n\n## Comment faire ?\n- Remplissez la pré-inscription en ligne ou appelez l'école au 02 51 54 23 05\n- La cheffe d'établissement vous propose un rendez-vous et une visite\n- Apportez le livret de famille, le carnet de santé et un justificatif de domicile\n\n## Contribution des familles\nLa contribution annuelle des familles finance les investissements de l'école (exemple : 25 € par mois et par enfant)."],
  mentions_legales: ['Mentions légales', "## Éditeur du site\nOGEC de l'école Saint-Joseph (exemple)\n7 rue du Lac, 85190 Maché\nTéléphone : 02 51 54 23 05\nE-mail : ec.mache.stjoseph@ddec85.org\n\n## Directrice de la publication\nLa cheffe d'établissement de l'école Saint-Joseph (nom à compléter).\n\n## Hébergement\nCloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis.\n\n## Photos\nAucun enfant reconnaissable n'apparaît en public sur ce site. Les photos nettes sont réservées aux familles de chaque classe, avec un code. Les visages sont floutés sur les versions publiques.\n\n## Propriété\nLes textes et illustrations de ce site appartiennent à l'école. Toute reproduction nécessite une autorisation.\n\nCe texte est un exemple à faire relire avant la mise en ligne."],
  confidentialite: ['Politique de confidentialité', "## Quelles données ?\n- Formulaires de contact et de pré-inscription : nom, téléphone, e-mail, informations sur l'enfant\n- Abonnement aux nouvelles : numéro ou e-mail et classe choisie\n- Inscriptions bénévoles : nom et contact\n- Messages WhatsApp envoyés au numéro de l'école (absences, publications de l'équipe)\n\n## Pourquoi ?\nUniquement pour répondre à votre demande, organiser la vie de l'école et vous prévenir des nouvelles. Aucune donnée n'est vendue ni utilisée pour de la publicité.\n\n## Combien de temps ?\nLes messages et pré-inscriptions sont supprimés au bout d'un an, les absences à la fin de l'année scolaire.\n\n## Cookies\nLe site n'utilise ni publicité ni mesure d'audience. Un seul cookie technique mémorise le code familles saisi, pour afficher les albums photos.\n\n## Vos droits\nVous pouvez demander à consulter, corriger ou supprimer vos données en écrivant à ec.mache.stjoseph@ddec85.org.\n\nCe texte est un exemple à faire relire avant la mise en ligne."],
}
for (const [cle, [titre, texte]] of Object.entries(contenus)) insert('contenus', { cle, titre, texte, exemple: 1 })

// ---------- Documents ----------
const fournitures = `## Pour tous
- Un cartable sans roulettes, assez grand pour un cahier 24 × 32
- Une gourde marquée au nom de l'enfant
- Une boîte de mouchoirs

## Maternelle (PS-MS et MS-GS)
- Un change complet dans un sac en tissu
- Un grand tee-shirt pour la peinture
- Un doudou pour la sieste (petits)

## CP-CE1 et CE1-CE2
- Une trousse : crayon à papier, gomme, taille-crayon, colle, ciseaux à bouts ronds
- Des crayons de couleur et des feutres
- Une ardoise blanche et deux feutres

## CE2-CM1 et CM2
- Deux trousses complètes (stylos bleu, vert, rouge et noir)
- Une règle de 30 cm, une équerre et un compas
- Un agenda (pas de cahier de textes)
- Une calculatrice simple

Les cahiers et manuels sont fournis par l'école. Merci de tout marquer au nom de l'enfant.`
const reglement = `## Horaires et ponctualité
Le portail ouvre à 8 h 35 et 13 h 20. Les enfants arrivent à l'heure : un retard perturbe toute la classe.

## Absences
Toute absence est signalée le matin même, par WhatsApp au contact « École Saint-Joseph » ou par téléphone au 02 51 54 23 05.

## Sortie des élèves
Les enfants de maternelle sont confiés uniquement aux personnes inscrites sur la fiche de renseignements.

## Respect et politesse
On se respecte, on s'écoute et on prend soin du matériel. Les jeux violents et les objets dangereux sont interdits.

## Santé
Aucun médicament n'est donné à l'école sans PAI. Un enfant malade reste à la maison.

## Téléphones
Les téléphones portables sont interdits pendant le temps scolaire.

Règlement d'exemple, à remplacer par le règlement officiel de l'école.`
const ficheUrgence = `## L'enfant
Nom et prénom : ______________________________
Date de naissance : ____ / ____ / ________
Classe : ____________

## Responsables légaux
Parent 1 : ______________________ Tél. : ______________
Parent 2 : ______________________ Tél. : ______________

## Personnes à prévenir en cas d'urgence
1. ______________________ Tél. : ______________
2. ______________________ Tél. : ______________

## Santé
Médecin traitant : ______________________ Tél. : ______________
Allergies, traitements, PAI : ________________________________
Vaccin antitétanique (date du dernier rappel) : ____ / ____ / ________

## Autorisation
En cas d'urgence, j'autorise l'école à faire transporter mon enfant à l'hôpital le plus proche.

Date et signature : ______________________

Fiche d'exemple : imprimez-la, remplissez-la et rapportez-la à l'enseignant(e).`
;[
  ['rentree', null, 'Liste des fournitures', 'Le matériel à prévoir pour chaque classe', fournitures, 1],
  ['rentree', null, 'Règlement intérieur', 'Les règles de vie de l\'école', reglement, 2],
  ["rentree", null, "Fiche d'urgence", 'À imprimer, remplir et rapporter', ficheUrgence, 3],
  ['entrainement', 'ps-ms', 'Les couleurs en chanson', 'Une petite chanson pour apprendre les couleurs', 'Rouge comme la fraise,\njaune comme le soleil,\nbleu comme le ciel,\nvert comme la pomme !\n\nChantez-la avec votre enfant en montrant des objets de la maison de chaque couleur.', 1],
  ['entrainement', 'ps-ms', 'Je reconnais mon prénom', 'Un jeu à faire à la maison', "- Écrivez le prénom de votre enfant en lettres capitales sur une feuille\n- Découpez les lettres et mélangez-les\n- Votre enfant remet les lettres dans l'ordre en s'aidant du modèle\n\nRecommencez avec les prénoms de la famille !", 2],
  ['entrainement', 'ms-gs', 'Compter jusqu\'à 10', 'Des idées de jeux du quotidien', "- Compter les marches de l'escalier\n- Mettre le couvert : combien de fourchettes ?\n- Jouer aux dés : qui fait le plus grand nombre ?\n\nObjectif de l'année : compter jusqu'à 30 en grande section.", 1],
  ['entrainement', 'ms-gs', 'Les lettres de l\'alphabet', 'Les lettres capitales travaillées en classe', "A B C D E F G H I J K L M\nN O P Q R S T U V W X Y Z\n\nCette semaine : les lettres de mon prénom et les lettres rondes (O, C, Q, G).", 2],
  ['entrainement', 'cp-ce1', 'Les sons de la semaine', 'ou, on, an', "## Le son [ou]\nune poule, un loup, la soupe, rouge, la roue\n\n## Le son [on]\nun ballon, le pont, mon oncle, un bonbon\n\n## Le son [an]\nmaman, un enfant, la dent, une lampe\n\nLis chaque mot à voix haute, puis cherche un nouveau mot pour chaque son.", 1],
  ['entrainement', 'cp-ce1', 'Fiche de lecture : Le canard du lac', 'Une petite histoire à lire', "Au bord du lac, il y a un petit canard.\nIl nage, il plonge, il fait des ronds dans l'eau.\nLe soir, il rentre près de sa maman.\n\n## Questions\n- Où vit le petit canard ?\n- Que fait-il dans l'eau ?\n- Avec qui rentre-t-il le soir ?", 2],
  ['entrainement', 'ce1-ce2', 'Les tables de multiplication', 'Tables de 2 à 5', "## Table de 2\n2, 4, 6, 8, 10, 12, 14, 16, 18, 20\n\n## Table de 5\n5, 10, 15, 20, 25, 30, 35, 40, 45, 50\n\nAstuce : la table de 5 se termine toujours par 0 ou 5 !", 1],
  ['entrainement', 'ce1-ce2', 'Dictée de mots', 'Les mots de la semaine', "- une maison, un jardin, la forêt\n- toujours, souvent, beaucoup\n- grand, petit, joli\n\nÉcris chaque mot trois fois, puis demande à quelqu'un de te les dicter.", 2],
  ['entrainement', 'ce2-cm1', 'Les continents', 'Leçon de géographie', "Il y a six continents habités :\n- l'Europe\n- l'Asie\n- l'Afrique\n- l'Amérique du Nord\n- l'Amérique du Sud\n- l'Océanie\n\nEt l'Antarctique, le continent de glace. Sauras-tu les placer sur une carte ?", 1],
  ['entrainement', 'ce2-cm1', 'Conjugaison : le présent', 'Les verbes du 1er groupe', "Chanter : je chante, tu chantes, il chante, nous chantons, vous chantez, ils chantent.\n\nÀ toi : conjugue les verbes jouer, danser et marcher au présent.", 2],
  ['entrainement', 'cm2', 'Les fractions', 'Rappels et exercices', "Une fraction partage une unité en parts égales.\n\n- 1/2 : une moitié\n- 1/4 : un quart\n- 3/4 : trois quarts\n\n## Exercice\nColorie 3/8 d'une pizza coupée en 8 parts. Combien de parts restent blanches ?", 1],
  ['entrainement', 'cm2', 'Préparer le collège', 'Les bonnes habitudes', "- Noter ses devoirs dans l'agenda chaque jour\n- Préparer son cartable la veille\n- Relire ses leçons le soir même\n- Oser poser des questions\n\nNous en reparlerons en classe avant la visite du collège.", 2],
].forEach(([categorie, classe_slug, titre, description, contenu, ordre]) => insert('documents', { categorie, classe_slug, titre, description, contenu, ordre, exemple: 1 }))

// ---------- FAQ (aide « Pose ta question ») ----------
;[
  ["Quels sont les horaires de l'école ?", "La classe a lieu le lundi, mardi, jeudi et vendredi, de 8 h 45 à 12 h et de 13 h 30 à 16 h 30. Le portail ouvre 10 minutes avant.", 'horaires heure heures ouverture portail matin après-midi sortie entrée'],
  ['À quelle heure ouvre la garderie ?', "Le Bilboquet (garderie) accueille les enfants dès 7 h 15 le matin et jusqu'à 19 h le soir.", 'garderie bilboquet périscolaire matin soir 7h15 19h accueil'],
  ["Y a-t-il un accueil le mercredi ?", "Oui, le Bilboquet accueille les enfants le mercredi de 7 h 30 à 18 h 30, à la journée ou à la demi-journée. Inscription au plus tard la veille.", 'mercredi centre loisirs bilboquet journée'],
  ['Où trouver les menus de la cantine ?', "Les menus sont publiés sur le site Clic&Miam. Créez votre espace avec le code de l'école (voir la page Cantine).", 'cantine menus menu repas manger clic miam déjeuner'],
  ['Combien coûte la cantine ?', "Le repas régulier coûte 3,90 € (exemple). L'inscription se fait en début d'année auprès de la responsable de la cantine.", 'cantine prix tarif tarifs coût repas inscription facture'],
  ['Comment inscrire mon enfant ?', "Remplissez la pré-inscription en ligne ou appelez l'école au 02 51 54 23 05. La cheffe d'établissement vous propose ensuite une visite.", 'inscription inscrire inscriptions préinscription nouvelle famille rentrée visite tps'],
  ['Mon enfant est malade, que faire ?', "Prévenez l'école le matin même : envoyez un message WhatsApp au contact « École Saint-Joseph » (prénom et motif) ou appelez le 02 51 54 23 05.", 'absence absent malade maladie prévenir signaler whatsapp retard'],
  ['Comment voir les photos de la classe ?', "Les photos nettes sont réservées aux familles : saisissez le code donné par l'enseignant(e) sous l'album. Il est mémorisé un an sur votre téléphone.", 'photos photo album code familles voir images'],
  ['Quand sont les prochaines vacances ?', "L'école suit le calendrier de la zone B. Toutes les dates sont dans l'agenda du site, que vous pouvez ajouter à votre téléphone.", 'vacances congés calendrier dates noël toussaint hiver printemps été'],
  ['Mon enfant peut-il prendre un médicament à l\'école ?', "Aucun médicament n'est donné sans PAI (projet d'accueil individualisé). Pour une allergie ou un traitement, parlez-en à la cheffe d'établissement.", 'médicament médicaments traitement allergie allergies pai santé'],
].forEach(([question, reponse, mots_cles], i) => insert('faq', { question, reponse, mots_cles, ordre: i + 1, exemple: 1 }))

// ---------- Bénévoles OGEC ----------
;[
  ['Installer le marché de Noël', '2026-12-11', '14 h – 16 h 30', 6, [['Céline Durand', '06 00 00 00 11']]],
  ['Tenir le stand crêpes du marché de Noël', '2026-12-11', '16 h 30 – 20 h', 4, [['Julien Petit', 'julien.petit@exemple.fr'], ['Aurélie Roux', '06 00 00 00 12']]],
  ['Buvette de la kermesse', '2027-06-27', '11 h – 14 h', 8, []],
].forEach(([titre, date, horaire, places, inscrits]) => {
  insert('creneaux', { titre, date, horaire, places, exemple: 1 })
  for (const [nom, contact] of inscrits) sql(`INSERT INTO benevoles (creneau_id, nom, contact, exemple) VALUES ((SELECT MAX(id) FROM creneaux), ${q(nom)}, ${q(contact)}, 1);`)
})

// ---------- Pré-inscriptions, absences, messages, abonnements ----------
insert('preinscriptions', { enfant_prenom: 'Louise', enfant_nom: 'Bertin', date_naissance: '2024-03-14', classe_souhaitee: 'TPS', rentree: 'Septembre 2027', parent_nom: 'Camille Bertin', telephone: '06 00 00 00 21', email: 'camille.bertin@exemple.fr', visite: 1, message: 'Son grand frère est en CE1-CE2.', statut: 'nouvelle', cree_le: '2026-11-20 20:14:00', exemple: 1 })
insert('preinscriptions', { enfant_prenom: 'Hugo', enfant_nom: 'Lambert', date_naissance: '2019-07-02', classe_souhaitee: 'CP-CE1', rentree: "En cours d'année", parent_nom: 'Nicolas Lambert', telephone: '06 00 00 00 22', email: null, visite: 1, message: 'Nous emménageons à Maché en janvier.', statut: 'contactee', cree_le: '2026-11-08 12:40:00', exemple: 1 })
insert('absences', { telephone_parent: '33699000011', message: 'Bonjour, Léo a de la fièvre, il reste à la maison aujourd\'hui.', classe_slug: 'ms-gs', recue_le: '2026-11-26 07:48:00', exemple: 1 })
insert('absences', { telephone_parent: '33699000012', message: 'Emma a rendez-vous chez l\'orthodontiste, elle arrivera à 10 h 30.', classe_slug: 'ce2-cm1', recue_le: '2026-11-27 08:02:00', exemple: 1 })
insert('messages', { nom: 'Sophie Caillaud', contact: 'sophie.caillaud@exemple.fr', sujet: 'Le Bilboquet', message: 'Bonjour, est-il possible d\'inscrire ma fille au Bilboquet seulement le jeudi soir ? Merci !', cree_le: '2026-11-24 18:22:00', exemple: 1 })
;[['cp-ce1', 'whatsapp', '06 00 00 00 31'], ['cp-ce1', 'email', 'famille.morin@exemple.fr'], ['ps-ms', 'whatsapp', '06 00 00 00 32'], [null, 'email', 'parents.guerin@exemple.fr']]
  .forEach(([classe_slug, canal, contact]) => insert('abonnements', { classe_slug, canal, contact, exemple: 1 }))

writeFileSync(new URL('../seed.sql', import.meta.url), out.join('\n') + '\n')
console.log(`seed.sql écrit : ${articles.length} articles, ${n - 1} images d'exemple.`)
