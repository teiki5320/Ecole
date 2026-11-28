-- Efface TOUS les contenus d'exemple (exemple = 1) avant la mise en ligne.
-- Les 6 classes sont gardées, mais leurs infos d'exemple (enseignant, codes familles, mots) sont vidées.
-- Ce que l'école a ajouté elle-même (exemple = 0) n'est pas touché.
DELETE FROM notifications WHERE exemple = 1 OR article_id IN (SELECT id FROM articles WHERE exemple = 1) OR abonnement_id IN (SELECT id FROM abonnements WHERE exemple = 1);
DELETE FROM photos WHERE exemple = 1 OR article_id IN (SELECT id FROM articles WHERE exemple = 1);
DELETE FROM articles WHERE exemple = 1;
DELETE FROM benevoles WHERE exemple = 1 OR creneau_id IN (SELECT id FROM creneaux WHERE exemple = 1);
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
DELETE FROM simulateur_messages;
DELETE FROM conversations;
UPDATE classes SET intro = NULL, enseignant = NULL, nb_eleves = NULL, salle = NULL, mot = NULL, code_familles = NULL;
