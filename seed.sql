-- CONTENUS D'EXEMPLE — généré par outils/generer-seed.mjs, ne pas modifier à la main.
-- Tout est marqué exemple = 1 : « npm run db:clean-exemples » efface tout en une commande.
-- Le fichier commence par effacer les anciens exemples : on peut le relancer sans doublon.

DELETE FROM notifications WHERE exemple = 1;
DELETE FROM benevoles WHERE exemple = 1;
DELETE FROM photos WHERE exemple = 1;
DELETE FROM photos WHERE article_id IN (SELECT id FROM articles WHERE exemple = 1);
DELETE FROM notifications WHERE article_id IN (SELECT id FROM articles WHERE exemple = 1);
DELETE FROM articles WHERE exemple = 1;
DELETE FROM benevoles WHERE creneau_id IN (SELECT id FROM creneaux WHERE exemple = 1);
DELETE FROM creneaux WHERE exemple = 1;
DELETE FROM evenements WHERE exemple = 1;
DELETE FROM membres WHERE exemple = 1;
DELETE FROM equipe WHERE exemple = 1;
DELETE FROM absences WHERE exemple = 1;
DELETE FROM alertes WHERE exemple = 1;
DELETE FROM contenus WHERE exemple = 1;
DELETE FROM documents WHERE exemple = 1;
DELETE FROM faq WHERE exemple = 1;
DELETE FROM preinscriptions WHERE exemple = 1;
DELETE FROM messages WHERE exemple = 1;
DELETE FROM abonnements WHERE exemple = 1;

UPDATE classes SET enseignant = 'Mme Claire Rousseau', nb_eleves = 24, salle = 'Salle des Coquelicots', code_familles = 'COQUELICOT', intro = 'Bienvenue chez les petits et les moyens ! On découvre l''école en douceur : jeux, chansons, peinture et beaucoup de câlins.', mot = 'Pensez à mettre un change complet dans le sac de votre enfant, marqué à son nom. Merci !' WHERE slug = 'ps-ms';
UPDATE classes SET enseignant = 'Mme Élodie Garnier', nb_eleves = 25, salle = 'Salle des Étoiles', code_familles = 'ETOILE', intro = 'Chez les moyens et les grands, on apprend à écrire son prénom, à compter et à grandir ensemble.', mot = 'Vendredi, on fête l''automne : chaque enfant peut apporter une feuille ou un marron trouvé en promenade.' WHERE slug = 'ms-gs';
UPDATE classes SET enseignant = 'Mme Sophie Martin', nb_eleves = 22, salle = 'Salle Bleue', code_familles = 'CANARD', intro = 'L''année des premières lectures ! Retrouvez ici les nouvelles de la classe, les photos et les petits mots de l''enseignante.', mot = 'Pensez à apporter des bottes pour la sortie de jeudi. Merci !' WHERE slug = 'cp-ce1';
UPDATE classes SET enseignant = 'M. Thomas Bernard', nb_eleves = 24, salle = 'Salle Verte', code_familles = 'CRAYON', intro = 'Écrire, compter, chercher, expérimenter : en CE1-CE2, on devient des élèves autonomes.', mot = 'Les séances de piscine reprennent en janvier : maillot, bonnet et serviette dans un sac à part.' WHERE slug = 'ce1-ce2';
UPDATE classes SET enseignant = 'Mme Julie Lefèvre', nb_eleves = 26, salle = 'Salle des Explorateurs', code_familles = 'GLOBE', intro = 'Cette année, nous partons explorer le monde : pays, cultures, sciences et grands projets de classe.', mot = 'Le carnet de lecture doit revenir chaque lundi. Merci de le signer après l''avoir regardé avec votre enfant.' WHERE slug = 'ce2-cm1';
UPDATE classes SET enseignant = 'M. Antoine Moreau', nb_eleves = 23, salle = 'Salle Orange', code_familles = 'BOUSSOLE', intro = 'Dernière année à Saint-Joseph : on prépare le collège avec méthode, curiosité et beaucoup de projets.', mot = 'Réunion d''information sur la classe découverte le mardi 12 janvier à 18 h. Venez nombreux !' WHERE slug = 'cm2';
INSERT INTO equipe (prenom, role, couleur, ordre, exemple) VALUES ('Isabelle Fournier', 'Cheffe d''établissement', '#F6D5D0', 1, 1);
INSERT INTO equipe (prenom, role, couleur, ordre, exemple) VALUES ('Nathalie', 'ASEM en PS-MS', '#F7E6B5', 2, 1);
INSERT INTO equipe (prenom, role, couleur, ordre, exemple) VALUES ('Sandrine', 'ASEM en MS-GS', '#F6D5D0', 3, 1);
INSERT INTO equipe (prenom, role, couleur, ordre, exemple) VALUES ('Karine', 'AESH (accompagnante)', '#CFE3D4', 4, 1);
INSERT INTO equipe (prenom, role, couleur, ordre, exemple) VALUES ('Patricia', 'Responsable de la cantine', '#F3DCC4', 5, 1);
INSERT INTO equipe (prenom, role, couleur, ordre, exemple) VALUES ('Laëtitia', 'Animatrice au Bilboquet', '#DCD3F0', 6, 1);
INSERT INTO equipe (prenom, role, couleur, ordre, exemple) VALUES ('Marc', 'Agent d''entretien', '#CFE0F2', 7, 1);
INSERT INTO membres (telephone, nom, role, classe_slug, recoit_absences, exemple) VALUES ('33600000101', 'Mme Rousseau', 'enseignant', 'ps-ms', 0, 1);
INSERT INTO membres (telephone, nom, role, classe_slug, recoit_absences, exemple) VALUES ('33600000102', 'Mme Garnier', 'enseignant', 'ms-gs', 0, 1);
INSERT INTO membres (telephone, nom, role, classe_slug, recoit_absences, exemple) VALUES ('33600000103', 'Mme Martin', 'enseignant', 'cp-ce1', 0, 1);
INSERT INTO membres (telephone, nom, role, classe_slug, recoit_absences, exemple) VALUES ('33600000104', 'M. Bernard', 'enseignant', 'ce1-ce2', 0, 1);
INSERT INTO membres (telephone, nom, role, classe_slug, recoit_absences, exemple) VALUES ('33600000105', 'Mme Lefèvre', 'enseignant', 'ce2-cm1', 0, 1);
INSERT INTO membres (telephone, nom, role, classe_slug, recoit_absences, exemple) VALUES ('33600000106', 'M. Moreau', 'enseignant', 'cm2', 0, 1);
INSERT INTO membres (telephone, nom, role, classe_slug, recoit_absences, exemple) VALUES ('33600000100', 'Mme Fournier (direction)', 'direction', NULL, 1, 1);
INSERT INTO membres (telephone, nom, role, classe_slug, recoit_absences, exemple) VALUES ('33600000200', 'Bruno Mercier (OGEC)', 'ogec', NULL, 0, 1);
INSERT INTO membres (telephone, nom, role, classe_slug, recoit_absences, exemple) VALUES ('33600000300', 'Patricia (cantine)', 'cantine', NULL, 1, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Une belle rentrée à Saint-Joseph', 'Les 144 élèves ont retrouvé le chemin de l''école sous le soleil. Bienvenue aux nouvelles familles et aux tout-petits qui découvrent la cour pour la première fois !', NULL, 'public', 'publie', 'Mme Fournier', '2026-09-01 17:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-1.svg', 'exemples/fete-1.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-2.svg', 'exemples/fete-2.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-3.svg', 'exemples/fete-3.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-4.svg', 'exemples/fete-4.flou.svg', 3, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Le spectacle de Noël', 'Chants, danses et une petite pièce de théâtre : les six classes ont enchanté les familles à la salle polyvalente. Un grand merci à l''OGEC pour le goûter !', NULL, 'public', 'publie', 'Mme Fournier', '2026-12-18 19:00:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musique-5.svg', 'exemples/musique-5.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musique-6.svg', 'exemples/musique-6.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musique-7.svg', 'exemples/musique-7.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musique-8.svg', 'exemples/musique-8.flou.svg', 3, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musique-9.svg', 'exemples/musique-9.flou.svg', 4, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Carnaval dans les rues de Maché', 'Masques, confettis et musique : le défilé du carnaval a fait le tour du bourg. Bravo aux enfants pour leurs magnifiques costumes fabriqués en classe.', NULL, 'public', 'publie', 'Mme Fournier', '2027-03-19 16:45:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/carnaval-10.svg', 'exemples/carnaval-10.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/carnaval-11.svg', 'exemples/carnaval-11.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/carnaval-12.svg', 'exemples/carnaval-12.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/carnaval-13.svg', 'exemples/carnaval-13.flou.svg', 3, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/carnaval-14.svg', 'exemples/carnaval-14.flou.svg', 4, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/carnaval-15.svg', 'exemples/carnaval-15.flou.svg', 5, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Nos premiers pas à la bibliothèque', 'Les petits et les moyens sont allés écouter des histoires à la bibliothèque. Chacun a choisi un album à rapporter en classe.', 'ps-ms', 'public', 'publie', 'Mme Rousseau', '2026-09-24 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/livres-16.svg', 'exemples/livres-16.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/livres-17.svg', 'exemples/livres-17.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/livres-18.svg', 'exemples/livres-18.flou.svg', 2, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Atelier peinture avec les mains', 'Rouge, jaune, bleu… et toutes les couleurs mélangées ! Les enfants ont peint une grande fresque de l''automne.', 'ps-ms', 'familles', 'publie', 'Mme Rousseau', '2026-11-12 16:15:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musee-19.svg', 'exemples/musee-19.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musee-20.svg', 'exemples/musee-20.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musee-21.svg', 'exemples/musee-21.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musee-22.svg', 'exemples/musee-22.flou.svg', 3, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('La galette des rois', 'Nous avons préparé et dégusté une galette. Qui a trouvé la fève ? Deux rois et une reine ont été couronnés.', 'ps-ms', 'public', 'publie', 'Mme Rousseau', '2027-02-04 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/cuisine-23.svg', 'exemples/cuisine-23.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/cuisine-24.svg', 'exemples/cuisine-24.flou.svg', 1, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Sortie à la ferme', 'Vaches, moutons, poules et petits lapins : une journée inoubliable à la ferme pédagogique.', 'ps-ms', 'familles', 'publie', 'Mme Rousseau', '2027-05-27 17:00:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/ferme-25.svg', 'exemples/ferme-25.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/ferme-26.svg', 'exemples/ferme-26.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/ferme-27.svg', 'exemples/ferme-27.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/ferme-28.svg', 'exemples/ferme-28.flou.svg', 3, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/ferme-29.svg', 'exemples/ferme-29.flou.svg', 4, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/ferme-30.svg', 'exemples/ferme-30.flou.svg', 5, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Promenade d''automne', 'Feuilles, marrons et pommes de pin : nous avons rempli nos paniers pour fabriquer un tableau de la nature.', 'ms-gs', 'public', 'publie', 'Mme Garnier', '2026-10-09 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/foret-31.svg', 'exemples/foret-31.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/foret-32.svg', 'exemples/foret-32.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/foret-33.svg', 'exemples/foret-33.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/foret-34.svg', 'exemples/foret-34.flou.svg', 3, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Cinéma de Noël', 'Séance de cinéma avec un joli dessin animé de Noël, et le retour en car en chantant.', 'ms-gs', 'public', 'publie', 'Mme Garnier', '2026-12-15 16:00:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/neige-35.svg', 'exemples/neige-35.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/neige-36.svg', 'exemples/neige-36.flou.svg', 1, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Les graines poussent !', 'Nous avons semé des haricots et des radis. Chaque matin, on observe et on arrose.', 'ms-gs', 'familles', 'publie', 'Mme Garnier', '2027-03-25 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/jardin-37.svg', 'exemples/jardin-37.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/jardin-38.svg', 'exemples/jardin-38.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/jardin-39.svg', 'exemples/jardin-39.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/jardin-40.svg', 'exemples/jardin-40.flou.svg', 3, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/jardin-41.svg', 'exemples/jardin-41.flou.svg', 4, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Enduro du jeudi', 'Tous les jeudis, on court autour du stade pour préparer le cross. Bravo à tous pour leurs efforts !', 'cp-ce1', 'public', 'publie', 'Mme Martin', '2026-10-08 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/sport-42.svg', 'exemples/sport-42.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/sport-43.svg', 'exemples/sport-43.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/sport-44.svg', 'exemples/sport-44.flou.svg', 2, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Gymnastique', 'Roulades, équilibres et sauts : la salle de sport est devenue un grand parcours.', 'cp-ce1', 'public', 'publie', 'Mme Martin', '2026-11-14 16:15:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/sport-45.svg', 'exemples/sport-45.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/sport-46.svg', 'exemples/sport-46.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/sport-47.svg', 'exemples/sport-47.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/sport-48.svg', 'exemples/sport-48.flou.svg', 3, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Sortie au lac d''Apremont', 'Sortie au lac avec les CP ce matin, on a observé les canards !', 'cp-ce1', 'familles', 'publie', 'Mme Martin', '2026-11-26 11:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/lac-49.svg', 'exemples/lac-49.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/lac-50.svg', 'exemples/lac-50.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/lac-51.svg', 'exemples/lac-51.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/lac-52.svg', 'exemples/lac-52.flou.svg', 3, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/lac-53.svg', 'exemples/lac-53.flou.svg', 4, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/lac-54.svg', 'exemples/lac-54.flou.svg', 5, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Nos premiers livres lus en entier', 'Grande fierté : plusieurs élèves ont lu leur premier petit livre en entier, et ils les ont lus aux plus petits.', 'cp-ce1', 'public', 'publie', 'Mme Martin', '2027-04-08 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/livres-55.svg', 'exemples/livres-55.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/livres-56.svg', 'exemples/livres-56.flou.svg', 1, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Défi tables de multiplication', 'Chaque vendredi, un petit quiz pour suivre les progrès. Les tables de 2 et de 5 sont déjà bien connues !', 'ce1-ce2', 'public', 'publie', 'M. Bernard', '2026-09-29 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/science-57.svg', 'exemples/science-57.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/science-58.svg', 'exemples/science-58.flou.svg', 1, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('C''est parti pour la piscine', 'Première séance de piscine : on apprend à flotter, à plonger la tête et à se déplacer sans peur.', 'ce1-ce2', 'public', 'publie', 'M. Bernard', '2027-01-14 16:45:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/plage-59.svg', 'exemples/plage-59.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/plage-60.svg', 'exemples/plage-60.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/plage-61.svg', 'exemples/plage-61.flou.svg', 2, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Expériences de sciences', 'L''eau, la glace et la vapeur : nous avons fait de vraies expériences avec des tubes et des thermomètres.', 'ce1-ce2', 'familles', 'publie', 'M. Bernard', '2027-04-01 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/science-62.svg', 'exemples/science-62.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/science-63.svg', 'exemples/science-63.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/science-64.svg', 'exemples/science-64.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/science-65.svg', 'exemples/science-65.flou.svg', 3, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/science-66.svg', 'exemples/science-66.flou.svg', 4, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Rallye vélo', 'Casques bien attachés : les élèves ont appris les règles de sécurité à vélo sur un parcours dans la cour.', 'ce1-ce2', 'public', 'publie', 'M. Bernard', '2027-06-10 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/velo-67.svg', 'exemples/velo-67.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/velo-68.svg', 'exemples/velo-68.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/velo-69.svg', 'exemples/velo-69.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/velo-70.svg', 'exemples/velo-70.flou.svg', 3, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Notre classe pourrait être un musée !', 'Après la visite du musée, chaque élève a présenté une œuvre de son choix. Nous avons accroché les reproductions dans le couloir.', 'ce2-cm1', 'public', 'publie', 'Mme Lefèvre', '2026-10-16 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musee-71.svg', 'exemples/musee-71.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musee-72.svg', 'exemples/musee-72.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musee-73.svg', 'exemples/musee-73.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/musee-74.svg', 'exemples/musee-74.flou.svg', 3, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Exposés sur les pays du monde', 'Le Japon, le Sénégal, le Canada et le Pérou étaient à l''honneur. Bravo pour ces exposés très bien préparés.', 'ce2-cm1', 'public', 'publie', 'Mme Lefèvre', '2026-12-10 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/espace-75.svg', 'exemples/espace-75.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/espace-76.svg', 'exemples/espace-76.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/espace-77.svg', 'exemples/espace-77.flou.svg', 2, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Le cirque à l''école', 'Une semaine avec une compagnie de cirque : jonglage, équilibre et acrobaties, avec un spectacle pour finir.', 'ce2-cm1', 'familles', 'publie', 'Mme Lefèvre', '2027-03-04 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/cirque-78.svg', 'exemples/cirque-78.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/cirque-79.svg', 'exemples/cirque-79.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/cirque-80.svg', 'exemples/cirque-80.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/cirque-81.svg', 'exemples/cirque-81.flou.svg', 3, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/cirque-82.svg', 'exemples/cirque-82.flou.svg', 4, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/cirque-83.svg', 'exemples/cirque-83.flou.svg', 5, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Visite du collège', 'Cours de sciences, CDI et repas à la cantine : une belle première découverte du collège.', 'cm2', 'public', 'publie', 'M. Moreau', '2026-11-05 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/livres-84.svg', 'exemples/livres-84.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/livres-85.svg', 'exemples/livres-85.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/livres-86.svg', 'exemples/livres-86.flou.svg', 2, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Observation du ciel', 'Avec un astronome amateur, nous avons observé la Lune et appris à reconnaître quelques constellations.', 'cm2', 'public', 'publie', 'M. Moreau', '2027-01-21 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/espace-87.svg', 'exemples/espace-87.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/espace-88.svg', 'exemples/espace-88.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/espace-89.svg', 'exemples/espace-89.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/espace-90.svg', 'exemples/espace-90.flou.svg', 3, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Classe découverte au bord de la mer', 'Quatre jours de pêche à pied, de char à voile et de veillées. Des souvenirs plein la tête !', 'cm2', 'familles', 'publie', 'M. Moreau', '2027-05-21 18:00:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/plage-91.svg', 'exemples/plage-91.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/plage-92.svg', 'exemples/plage-92.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/plage-93.svg', 'exemples/plage-93.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/plage-94.svg', 'exemples/plage-94.flou.svg', 3, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/plage-95.svg', 'exemples/plage-95.flou.svg', 4, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/plage-96.svg', 'exemples/plage-96.flou.svg', 5, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Marché de Noël 2025', 'Merci aux familles venues nombreuses au marché de Noël de l''OGEC : les bénéfices ont financé les sorties de l''année.', NULL, 'public', 'publie', 'Mme Fournier', '2025-12-12 17:00:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-97.svg', 'exemples/fete-97.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-98.svg', 'exemples/fete-98.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-99.svg', 'exemples/fete-99.flou.svg', 2, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Le potager de printemps', 'Les élèves ont préparé les bacs du potager et planté fraises, salades et capucines.', 'ce2-cm1', 'public', 'publie', 'Mme Lefèvre', '2026-03-20 16:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/jardin-100.svg', 'exemples/jardin-100.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/jardin-101.svg', 'exemples/jardin-101.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/jardin-102.svg', 'exemples/jardin-102.flou.svg', 2, 1);
INSERT INTO articles (titre, texte, classe_slug, visibilite, statut, auteur_nom, cree_le, exemple) VALUES ('Kermesse 2026', 'Jeux, chants et tombola sous un grand soleil. Merci aux bénévoles qui ont fait de cette fête une réussite !', NULL, 'public', 'publie', 'Mme Fournier', '2026-06-28 18:30:00', 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-103.svg', 'exemples/fete-103.flou.svg', 0, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-104.svg', 'exemples/fete-104.flou.svg', 1, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-105.svg', 'exemples/fete-105.flou.svg', 2, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-106.svg', 'exemples/fete-106.flou.svg', 3, 1);
INSERT INTO photos (article_id, cle_originale, cle_publique, ordre, exemple) VALUES ((SELECT MAX(id) FROM articles), 'exemples/fete-107.svg', 'exemples/fete-107.flou.svg', 4, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Vacances de la Toussaint', '2026-10-17', '2026-11-01', 'vacances', NULL, NULL, NULL, NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Vacances de Noël', '2026-12-19', '2027-01-03', 'vacances', NULL, NULL, NULL, NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Vacances d''hiver', '2027-02-20', '2027-03-07', 'vacances', NULL, NULL, NULL, NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Vacances de printemps', '2027-04-17', '2027-05-02', 'vacances', NULL, NULL, NULL, NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Début des vacances d''été', '2027-07-03', NULL, 'vacances', NULL, NULL, NULL, NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Assemblée générale de l''OGEC', '2026-10-08', NULL, 'ogec', NULL, 'Salle de motricité', '20 h', NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Marché de Noël', '2026-12-11', NULL, 'ogec', NULL, 'Cour de l''école', '16 h 30 – 20 h', 'https://www.helloasso.com/', 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Loto de l''OGEC', '2027-02-06', NULL, 'ogec', NULL, 'Salle polyvalente de Maché', '19 h 30', 'https://www.helloasso.com/', 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Kermesse', '2027-06-27', NULL, 'ogec', NULL, 'Cour de l''école', 'à partir de 11 h', 'https://www.helloasso.com/', 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Photo de classe', '2026-10-06', NULL, 'ecole', NULL, NULL, 'matin', NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Spectacle de Noël', '2026-12-18', NULL, 'ecole', NULL, 'Salle polyvalente', '18 h', NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Portes ouvertes', '2027-01-30', NULL, 'ecole', NULL, 'École Saint-Joseph', '10 h – 12 h 30', NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Carnaval', '2027-03-19', NULL, 'ecole', NULL, 'Départ de la cour', '14 h', NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Sortie à la bibliothèque', '2026-12-04', NULL, 'classe', 'cp-ce1', 'Bibliothèque de Maché', 'matin', NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Cinéma de Noël', '2026-12-15', NULL, 'classe', 'ms-gs', NULL, 'après-midi', NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Première séance de piscine', '2027-01-14', NULL, 'classe', 'ce1-ce2', 'Piscine intercommunale', 'matin', NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Classe découverte à la mer', '2027-05-18', '2027-05-21', 'classe', 'cm2', 'Bord de mer', NULL, NULL, 1);
INSERT INTO evenements (titre, date_debut, date_fin, type, classe_slug, lieu, horaire, lien, exemple) VALUES ('Sortie à la ferme', '2027-05-27', NULL, 'classe', 'ps-ms', 'Ferme pédagogique', 'journée', NULL, 1);
INSERT INTO alertes (texte, active, exemple) VALUES ('Exemple : l''école sera exceptionnellement fermée vendredi en raison de la neige.', 0, 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('accueil_intro', 'Accueil', 'Bienvenue à l''école Saint-Joseph de Maché. Découvrez nos classes, la vie de l''école et toutes les informations utiles aux familles.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('portes_ouvertes', 'Portes ouvertes', 'Venez visiter les classes et rencontrer l''équipe le samedi 30 janvier 2027, de 10 h à 12 h 30.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('ecole_presentation', 'Bienvenue à Saint-Joseph', 'Nichée au cœur du bourg de Maché, à deux pas du lac d''Apremont, l''école Saint-Joseph accueille les enfants de la Toute Petite Section au CM2 dans six classes.

École catholique sous contrat d''association avec l''État, elle suit les programmes de l''Éducation nationale et fait partie de l''Enseignement catholique de Vendée. Elle est ouverte à toutes les familles, dans le respect des convictions de chacun.

Notre petite taille est une force : chaque enfant est connu de toute l''équipe, les grands prennent soin des petits, et les familles trouvent toujours une porte ouverte.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('ecole_projet', 'Notre projet éducatif', '## Apprendre avec confiance
Chaque enfant avance à son rythme. Nous valorisons les réussites, l''entraide et le goût de l''effort.

## Grandir ensemble
- Le respect de soi, des autres et de la nature
- La coopération entre les classes (tutorat des grands pour les petits)
- L''ouverture aux autres et au monde

## S''ouvrir au monde
Sorties, rencontres, projets artistiques et sportifs : l''école s''ouvre sur la commune, le lac et bien au-delà.

## Une école catholique ouverte à tous
Temps d''éveil à la foi et de culture chrétienne, fêtes de l''année, attention portée à chacun.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('ecole_journee', 'Une journée type', '- 7 h 15 : accueil au Bilboquet (garderie)
- 8 h 35 : ouverture du portail
- 8 h 45 : début de la classe
- 10 h 15 : récréation
- 12 h : déjeuner à la cantine
- 13 h 20 : temps calme ou sieste pour les plus petits
- 15 h 15 : récréation
- 16 h 30 : sortie des classes ou garderie jusqu''à 19 h', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('ecole_horaires', 'Horaires', 'Lundi, mardi, jeudi et vendredi
8 h 45 – 12 h et 13 h 30 – 16 h 30

Ouverture du portail 10 minutes avant chaque entrée.

Pas de classe le mercredi : accueil de loisirs au Bilboquet.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('cantine_code', 'Code Clic&Miam', 'MACHE85', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('cantine_allergies', 'Allergies et PAI', 'En cas d''allergie ou de régime particulier, un PAI (projet d''accueil individualisé) est mis en place avec la famille, le médecin scolaire et la cantine.

Parlez-en à la cheffe d''établissement dès l''inscription.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('cantine_tarifs', 'Tarifs et inscription', '- Repas régulier : 3,90 €
- Repas occasionnel : 4,40 €
- Panier repas (PAI) : 1,50 €

Inscription en début d''année auprès de Patricia, responsable de la cantine. Facturation mensuelle.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('cantine_infos', 'Bon à savoir', 'Les repas sont préparés chaque matin par notre prestataire, avec des produits de saison et un repas végétarien par semaine. Les enfants de maternelle sont servis à table, les élémentaires passent au self.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('ogec_presentation', 'L''OGEC, c''est quoi ?', 'L''OGEC (Organisme de gestion de l''enseignement catholique) est l''association de parents bénévoles qui gère l''école : budget, bâtiments, personnel non enseignant, cantine.

Il organise aussi les grandes fêtes de l''année, dont les bénéfices financent les sorties, le matériel et les projets des classes.

Président (exemple) : Bruno Mercier. Toutes les bonnes volontés sont les bienvenues !', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('ogec_dons', 'Soutenir l''école', 'Un don à l''OGEC aide à financer les projets des classes. Il ouvre droit à une réduction d''impôt de 66 % de son montant (un reçu fiscal vous est envoyé).', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('ogec_dons_lien', 'Lien des dons', 'https://www.helloasso.com/', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('bilboquet_presentation', 'Bienvenue au Bilboquet', 'Le Bilboquet est l''accueil périscolaire des enfants de l''école : garderie du matin et du soir, mercredis et une partie des vacances.

Jeux, activités manuelles, lecture et grand air : un temps détendu, avec une équipe d''animatrices diplômées. Un goûter est servi le soir.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('bilboquet_horaires', 'Horaires', '- Matin : 7 h 15 – 8 h 35
- Soir : 16 h 30 – 19 h
- Mercredi : 7 h 30 – 18 h 30 (journée ou demi-journée)
- Vacances : selon le programme', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('bilboquet_tarifs', 'Tarifs (exemple)', 'Tarifs selon le quotient familial, de 0,45 € à 0,90 € la demi-heure. Inscription au plus tard la veille.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('bilboquet_contact', 'Contact', 'Laëtitia, responsable
06 00 00 00 00 (numéro d''exemple)
bilboquet@exemple.fr', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('infos_inscriptions', 'Inscriptions', 'Les inscriptions sont possibles toute l''année, dès 2 ans et demi pour la Toute Petite Section.

## Comment faire ?
- Remplissez la pré-inscription en ligne ou appelez l''école au 02 51 54 23 05
- La cheffe d''établissement vous propose un rendez-vous et une visite
- Apportez le livret de famille, le carnet de santé et un justificatif de domicile

## Contribution des familles
La contribution annuelle des familles finance les investissements de l''école (exemple : 25 € par mois et par enfant).', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('mentions_legales', 'Mentions légales', '## Éditeur du site
OGEC de l''école Saint-Joseph (exemple)
7 rue du Lac, 85190 Maché
Téléphone : 02 51 54 23 05
E-mail : ec.mache.stjoseph@ddec85.org

## Directrice de la publication
La cheffe d''établissement de l''école Saint-Joseph (nom à compléter).

## Hébergement
Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis.

## Photos
Aucun enfant reconnaissable n''apparaît en public sur ce site. Les photos nettes sont réservées aux familles de chaque classe, avec un code. Les visages sont floutés sur les versions publiques.

## Propriété
Les textes et illustrations de ce site appartiennent à l''école. Toute reproduction nécessite une autorisation.

Ce texte est un exemple à faire relire avant la mise en ligne.', 1);
INSERT INTO contenus (cle, titre, texte, exemple) VALUES ('confidentialite', 'Politique de confidentialité', '## Quelles données ?
- Formulaires de contact et de pré-inscription : nom, téléphone, e-mail, informations sur l''enfant
- Abonnement aux nouvelles : numéro ou e-mail et classe choisie
- Inscriptions bénévoles : nom et contact
- Messages WhatsApp envoyés au numéro de l''école (absences, publications de l''équipe)

## Pourquoi ?
Uniquement pour répondre à votre demande, organiser la vie de l''école et vous prévenir des nouvelles. Aucune donnée n''est vendue ni utilisée pour de la publicité.

## Combien de temps ?
Les messages et pré-inscriptions sont supprimés au bout d''un an, les absences à la fin de l''année scolaire.

## Cookies
Le site n''utilise ni publicité ni mesure d''audience. Un seul cookie technique mémorise le code familles saisi, pour afficher les albums photos.

## Vos droits
Vous pouvez demander à consulter, corriger ou supprimer vos données en écrivant à ec.mache.stjoseph@ddec85.org.

Ce texte est un exemple à faire relire avant la mise en ligne.', 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('rentree', NULL, 'Liste des fournitures', 'Le matériel à prévoir pour chaque classe', '## Pour tous
- Un cartable sans roulettes, assez grand pour un cahier 24 × 32
- Une gourde marquée au nom de l''enfant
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

Les cahiers et manuels sont fournis par l''école. Merci de tout marquer au nom de l''enfant.', 1, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('rentree', NULL, 'Règlement intérieur', 'Les règles de vie de l''école', '## Horaires et ponctualité
Le portail ouvre à 8 h 35 et 13 h 20. Les enfants arrivent à l''heure : un retard perturbe toute la classe.

## Absences
Toute absence est signalée le matin même, par WhatsApp au contact « École Saint-Joseph » ou par téléphone au 02 51 54 23 05.

## Sortie des élèves
Les enfants de maternelle sont confiés uniquement aux personnes inscrites sur la fiche de renseignements.

## Respect et politesse
On se respecte, on s''écoute et on prend soin du matériel. Les jeux violents et les objets dangereux sont interdits.

## Santé
Aucun médicament n''est donné à l''école sans PAI. Un enfant malade reste à la maison.

## Téléphones
Les téléphones portables sont interdits pendant le temps scolaire.

Règlement d''exemple, à remplacer par le règlement officiel de l''école.', 2, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('rentree', NULL, 'Fiche d''urgence', 'À imprimer, remplir et rapporter', '## L''enfant
Nom et prénom : ______________________________
Date de naissance : ____ / ____ / ________
Classe : ____________

## Responsables légaux
Parent 1 : ______________________ Tél. : ______________
Parent 2 : ______________________ Tél. : ______________

## Personnes à prévenir en cas d''urgence
1. ______________________ Tél. : ______________
2. ______________________ Tél. : ______________

## Santé
Médecin traitant : ______________________ Tél. : ______________
Allergies, traitements, PAI : ________________________________
Vaccin antitétanique (date du dernier rappel) : ____ / ____ / ________

## Autorisation
En cas d''urgence, j''autorise l''école à faire transporter mon enfant à l''hôpital le plus proche.

Date et signature : ______________________

Fiche d''exemple : imprimez-la, remplissez-la et rapportez-la à l''enseignant(e).', 3, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'ps-ms', 'Les couleurs en chanson', 'Une petite chanson pour apprendre les couleurs', 'Rouge comme la fraise,
jaune comme le soleil,
bleu comme le ciel,
vert comme la pomme !

Chantez-la avec votre enfant en montrant des objets de la maison de chaque couleur.', 1, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'ps-ms', 'Je reconnais mon prénom', 'Un jeu à faire à la maison', '- Écrivez le prénom de votre enfant en lettres capitales sur une feuille
- Découpez les lettres et mélangez-les
- Votre enfant remet les lettres dans l''ordre en s''aidant du modèle

Recommencez avec les prénoms de la famille !', 2, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'ms-gs', 'Compter jusqu''à 10', 'Des idées de jeux du quotidien', '- Compter les marches de l''escalier
- Mettre le couvert : combien de fourchettes ?
- Jouer aux dés : qui fait le plus grand nombre ?

Objectif de l''année : compter jusqu''à 30 en grande section.', 1, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'ms-gs', 'Les lettres de l''alphabet', 'Les lettres capitales travaillées en classe', 'A B C D E F G H I J K L M
N O P Q R S T U V W X Y Z

Cette semaine : les lettres de mon prénom et les lettres rondes (O, C, Q, G).', 2, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'cp-ce1', 'Les sons de la semaine', 'ou, on, an', '## Le son [ou]
une poule, un loup, la soupe, rouge, la roue

## Le son [on]
un ballon, le pont, mon oncle, un bonbon

## Le son [an]
maman, un enfant, la dent, une lampe

Lis chaque mot à voix haute, puis cherche un nouveau mot pour chaque son.', 1, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'cp-ce1', 'Fiche de lecture : Le canard du lac', 'Une petite histoire à lire', 'Au bord du lac, il y a un petit canard.
Il nage, il plonge, il fait des ronds dans l''eau.
Le soir, il rentre près de sa maman.

## Questions
- Où vit le petit canard ?
- Que fait-il dans l''eau ?
- Avec qui rentre-t-il le soir ?', 2, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'ce1-ce2', 'Les tables de multiplication', 'Tables de 2 à 5', '## Table de 2
2, 4, 6, 8, 10, 12, 14, 16, 18, 20

## Table de 5
5, 10, 15, 20, 25, 30, 35, 40, 45, 50

Astuce : la table de 5 se termine toujours par 0 ou 5 !', 1, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'ce1-ce2', 'Dictée de mots', 'Les mots de la semaine', '- une maison, un jardin, la forêt
- toujours, souvent, beaucoup
- grand, petit, joli

Écris chaque mot trois fois, puis demande à quelqu''un de te les dicter.', 2, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'ce2-cm1', 'Les continents', 'Leçon de géographie', 'Il y a six continents habités :
- l''Europe
- l''Asie
- l''Afrique
- l''Amérique du Nord
- l''Amérique du Sud
- l''Océanie

Et l''Antarctique, le continent de glace. Sauras-tu les placer sur une carte ?', 1, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'ce2-cm1', 'Conjugaison : le présent', 'Les verbes du 1er groupe', 'Chanter : je chante, tu chantes, il chante, nous chantons, vous chantez, ils chantent.

À toi : conjugue les verbes jouer, danser et marcher au présent.', 2, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'cm2', 'Les fractions', 'Rappels et exercices', 'Une fraction partage une unité en parts égales.

- 1/2 : une moitié
- 1/4 : un quart
- 3/4 : trois quarts

## Exercice
Colorie 3/8 d''une pizza coupée en 8 parts. Combien de parts restent blanches ?', 1, 1);
INSERT INTO documents (categorie, classe_slug, titre, description, contenu, ordre, exemple) VALUES ('entrainement', 'cm2', 'Préparer le collège', 'Les bonnes habitudes', '- Noter ses devoirs dans l''agenda chaque jour
- Préparer son cartable la veille
- Relire ses leçons le soir même
- Oser poser des questions

Nous en reparlerons en classe avant la visite du collège.', 2, 1);
INSERT INTO faq (question, reponse, mots_cles, ordre, exemple) VALUES ('Quels sont les horaires de l''école ?', 'La classe a lieu le lundi, mardi, jeudi et vendredi, de 8 h 45 à 12 h et de 13 h 30 à 16 h 30. Le portail ouvre 10 minutes avant.', 'horaires heure heures ouverture portail matin après-midi sortie entrée', 1, 1);
INSERT INTO faq (question, reponse, mots_cles, ordre, exemple) VALUES ('À quelle heure ouvre la garderie ?', 'Le Bilboquet (garderie) accueille les enfants dès 7 h 15 le matin et jusqu''à 19 h le soir.', 'garderie bilboquet périscolaire matin soir 7h15 19h accueil', 2, 1);
INSERT INTO faq (question, reponse, mots_cles, ordre, exemple) VALUES ('Y a-t-il un accueil le mercredi ?', 'Oui, le Bilboquet accueille les enfants le mercredi de 7 h 30 à 18 h 30, à la journée ou à la demi-journée. Inscription au plus tard la veille.', 'mercredi centre loisirs bilboquet journée', 3, 1);
INSERT INTO faq (question, reponse, mots_cles, ordre, exemple) VALUES ('Où trouver les menus de la cantine ?', 'Les menus sont publiés sur le site Clic&Miam. Créez votre espace avec le code de l''école (voir la page Cantine).', 'cantine menus menu repas manger clic miam déjeuner', 4, 1);
INSERT INTO faq (question, reponse, mots_cles, ordre, exemple) VALUES ('Combien coûte la cantine ?', 'Le repas régulier coûte 3,90 € (exemple). L''inscription se fait en début d''année auprès de la responsable de la cantine.', 'cantine prix tarif tarifs coût repas inscription facture', 5, 1);
INSERT INTO faq (question, reponse, mots_cles, ordre, exemple) VALUES ('Comment inscrire mon enfant ?', 'Remplissez la pré-inscription en ligne ou appelez l''école au 02 51 54 23 05. La cheffe d''établissement vous propose ensuite une visite.', 'inscription inscrire inscriptions préinscription nouvelle famille rentrée visite tps', 6, 1);
INSERT INTO faq (question, reponse, mots_cles, ordre, exemple) VALUES ('Mon enfant est malade, que faire ?', 'Prévenez l''école le matin même : envoyez un message WhatsApp au contact « École Saint-Joseph » (prénom et motif) ou appelez le 02 51 54 23 05.', 'absence absent malade maladie prévenir signaler whatsapp retard', 7, 1);
INSERT INTO faq (question, reponse, mots_cles, ordre, exemple) VALUES ('Comment voir les photos de la classe ?', 'Les photos nettes sont réservées aux familles : saisissez le code donné par l''enseignant(e) sous l''album. Il est mémorisé un an sur votre téléphone.', 'photos photo album code familles voir images', 8, 1);
INSERT INTO faq (question, reponse, mots_cles, ordre, exemple) VALUES ('Quand sont les prochaines vacances ?', 'L''école suit le calendrier de la zone B. Toutes les dates sont dans l''agenda du site, que vous pouvez ajouter à votre téléphone.', 'vacances congés calendrier dates noël toussaint hiver printemps été', 9, 1);
INSERT INTO faq (question, reponse, mots_cles, ordre, exemple) VALUES ('Mon enfant peut-il prendre un médicament à l''école ?', 'Aucun médicament n''est donné sans PAI (projet d''accueil individualisé). Pour une allergie ou un traitement, parlez-en à la cheffe d''établissement.', 'médicament médicaments traitement allergie allergies pai santé', 10, 1);
INSERT INTO creneaux (titre, date, horaire, places, exemple) VALUES ('Installer le marché de Noël', '2026-12-11', '14 h – 16 h 30', 6, 1);
INSERT INTO benevoles (creneau_id, nom, contact, exemple) VALUES ((SELECT MAX(id) FROM creneaux), 'Céline Durand', '06 00 00 00 11', 1);
INSERT INTO creneaux (titre, date, horaire, places, exemple) VALUES ('Tenir le stand crêpes du marché de Noël', '2026-12-11', '16 h 30 – 20 h', 4, 1);
INSERT INTO benevoles (creneau_id, nom, contact, exemple) VALUES ((SELECT MAX(id) FROM creneaux), 'Julien Petit', 'julien.petit@exemple.fr', 1);
INSERT INTO benevoles (creneau_id, nom, contact, exemple) VALUES ((SELECT MAX(id) FROM creneaux), 'Aurélie Roux', '06 00 00 00 12', 1);
INSERT INTO creneaux (titre, date, horaire, places, exemple) VALUES ('Buvette de la kermesse', '2027-06-27', '11 h – 14 h', 8, 1);
INSERT INTO preinscriptions (enfant_prenom, enfant_nom, date_naissance, classe_souhaitee, rentree, parent_nom, telephone, email, visite, message, statut, cree_le, exemple) VALUES ('Louise', 'Bertin', '2024-03-14', 'TPS', 'Septembre 2027', 'Camille Bertin', '06 00 00 00 21', 'camille.bertin@exemple.fr', 1, 'Son grand frère est en CE1-CE2.', 'nouvelle', '2026-11-20 20:14:00', 1);
INSERT INTO preinscriptions (enfant_prenom, enfant_nom, date_naissance, classe_souhaitee, rentree, parent_nom, telephone, email, visite, message, statut, cree_le, exemple) VALUES ('Hugo', 'Lambert', '2019-07-02', 'CP-CE1', 'En cours d''année', 'Nicolas Lambert', '06 00 00 00 22', NULL, 1, 'Nous emménageons à Maché en janvier.', 'contactee', '2026-11-08 12:40:00', 1);
INSERT INTO absences (telephone_parent, message, classe_slug, recue_le, exemple) VALUES ('33699000011', 'Bonjour, Léo a de la fièvre, il reste à la maison aujourd''hui.', 'ms-gs', '2026-11-26 07:48:00', 1);
INSERT INTO absences (telephone_parent, message, classe_slug, recue_le, exemple) VALUES ('33699000012', 'Emma a rendez-vous chez l''orthodontiste, elle arrivera à 10 h 30.', 'ce2-cm1', '2026-11-27 08:02:00', 1);
INSERT INTO messages (nom, contact, sujet, message, cree_le, exemple) VALUES ('Sophie Caillaud', 'sophie.caillaud@exemple.fr', 'Le Bilboquet', 'Bonjour, est-il possible d''inscrire ma fille au Bilboquet seulement le jeudi soir ? Merci !', '2026-11-24 18:22:00', 1);
INSERT INTO abonnements (classe_slug, canal, contact, exemple) VALUES ('cp-ce1', 'whatsapp', '06 00 00 00 31', 1);
INSERT INTO abonnements (classe_slug, canal, contact, exemple) VALUES ('cp-ce1', 'email', 'famille.morin@exemple.fr', 1);
INSERT INTO abonnements (classe_slug, canal, contact, exemple) VALUES ('ps-ms', 'whatsapp', '06 00 00 00 32', 1);
INSERT INTO abonnements (classe_slug, canal, contact, exemple) VALUES (NULL, 'email', 'parents.guerin@exemple.fr', 1);
