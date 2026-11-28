# Site de l'école Saint-Joseph de Maché

Site complet de l'école (style « Cour de récré pastel », mascotte Crayonne) et assistant WhatsApp : les enseignants publient, l'OGEC annonce ses événements, les parents signalent les absences, le tout par simple message.

Tout tourne sur Cloudflare dans un seul Worker (Hono + JSX) :

- **Base D1** : `schema.sql` (classes, membres, articles, photos, agenda, absences, FAQ, documents, bénévoles, pré-inscriptions, abonnements…).
- **R2** : photos. Les originales ne sont servies qu'aux familles qui ont saisi le code de la classe ; le public ne voit que les versions floutées.
- **Webhook WhatsApp** (`/webhook/whatsapp`) et **simulateur** (`/admin/simulateur`) pour tout tester sans compte Meta.

Le site est actuellement rempli de **contenus d'exemple** (noms fictifs, illustrations sans personne). Seules l'adresse, le téléphone, l'e-mail et les noms des classes sont réels.

## Mise en route (local)

```bash
npm install
cp .dev.vars.example .dev.vars   # puis choisir le mot de passe de l'administration
npm run db:init                  # crée les tables
npm run db:seed                  # ajoute les contenus d'exemple
npm run dev                      # http://localhost:8787
```

`npm run db:reset` repart de zéro (tables + exemples).

## Les pages

| Page | Adresse |
| --- | --- |
| Accueil : marelle, livre animé, Crayonne, portes ouvertes, classes, nouvelles, événements, aide | `/` |
| L'école : présentation, projet éducatif, équipe, journée type, horaires | `/ecole` |
| Nos classes, puis une page par classe (enseignant, nouvelles, mot, À venir, Pour s'entraîner, abonnement) | `/classes`, `/classes/cp-ce1` |
| Actualités avec filtre par classe, page article (galerie, album familles, partage WhatsApp) | `/actualites`, `/articles/1` |
| Archives des années scolaires passées | `/archives` |
| Agenda : calendrier du mois, Prochainement, abonnement téléphone | `/agenda`, `/agenda.ics` |
| Cantine : Clic&Miam, allergies et PAI, tarifs, absence | `/cantine` |
| OGEC : présentation, événements HelloAsso, bénévoles (inscription), dons | `/ogec` |
| Le Bilboquet (périscolaire) | `/bilboquet` |
| Infos pratiques : documents de rentrée, FAQ, inscriptions | `/infos`, `/documents/1` |
| Pose ta question (réponses tirées de la FAQ) | `/aide` |
| Pré-inscription (enregistrée en base) | `/preinscription` |
| Coin des enfants : jeux (nombres, lettres, memory) par niveau, comptine, coloriages | `/enfants` |
| Contact : adresse, plan, formulaire | `/contact` |
| Mentions légales, confidentialité | `/mentions-legales`, `/confidentialite` |

## Administration (`/admin`)

Protégée par le mot de passe du secret `ADMIN_MOT_DE_PASSE` (fichier `.dev.vars` en local, `wrangler secret put ADMIN_MOT_DE_PASSE` en ligne). Sans ce secret, l'administration est fermée.

- **Articles** : validation, retrait, remise en ligne. Option « validation par la direction » : les articles des enseignants attendent alors d'être validés.
- **Agenda**, **bandeau d'alerte** (affiché en haut de toutes les pages), **membres** (numéros WhatsApp autorisés), **classes et codes familles**.
- **Absences reçues**, **pré-inscriptions**, **messages**, **bénévoles**, **abonnements** et journal des notifications.
- **Textes du site** (présentation, horaires, tarifs…) et **FAQ** de l'aide.

## Simulateur WhatsApp (`/admin/simulateur`)

On choisit qui on est (un membre de l'équipe ou un parent), on écrit un message ou on envoie une image d'exemple, et on touche les boutons comme sur un téléphone. Les réponses passent par le même code que le vrai webhook (`src/whatsapp.ts`) ; seul le canal d'envoi change.

Parcours à tester : publication (photos + phrase → classe → « Tout le monde » ou « Les familles »), modifier ou retirer l'article, absence d'un parent, événement de l'OGEC (« Un événement » puis une date), validation par la direction.

## Effacer les exemples avant la mise en ligne

Chaque contenu d'exemple est enregistré avec `exemple = 1`. Une seule commande les efface (articles, photos, agenda, membres, équipe, textes, FAQ, documents…) et vide les infos d'exemple des classes (enseignants, codes familles). Ce que l'école a saisi elle-même n'est pas touché.

```bash
npm run db:clean-exemples          # base locale
npm run db:clean-exemples:remote   # base en ligne
```

Les contenus d'exemple sont décrits dans `outils/generer-seed.mjs`, qui produit `seed.sql`.

## En attente de branchement

- **Floutage des visages** : `src/floutage.ts` (fonction `produireVersionPublique`). Tant qu'il n'est pas branché, les vraies photos restent réservées aux familles.
- **Notifications** : `src/notifications.ts`. L'envoi est simulé (noté dans la table `notifications`) ; à brancher sur WhatsApp (modèle de message validé par Meta) ou Web Push.
- Liens HelloAsso, code Clic&Miam, tarifs, horaires, textes légaux : exemples à remplacer.

## WhatsApp (API Cloud de Meta)

1. Créer une appli sur developers.facebook.com, produit WhatsApp, avec le numéro dédié de l'école.
2. Renseigner `WHATSAPP_PHONE_NUMBER_ID` dans `wrangler.toml`, puis les secrets :
   `wrangler secret put WHATSAPP_TOKEN`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`.
3. Webhook : `https://<domaine>/webhook/whatsapp`, abonnement au champ `messages`.
4. Pour prévenir l'équipe d'une absence hors de la fenêtre de 24 h, créer un modèle de message « absence_signalee » (catégorie utilitaire) et l'utiliser à la place du texte libre.

## Déploiement

```bash
npx wrangler d1 create ecole-mache          # copier l'identifiant dans wrangler.toml
npx wrangler r2 bucket create ecole-mache-photos
npx wrangler secret put ADMIN_MOT_DE_PASSE
npm run db:init:remote
npm run db:seed:remote                      # facultatif : pour montrer le site rempli
npm run deploy
```

## Maquettes

Les maquettes de référence sont dans `maquettes/` (accueil, classe, cantine, agenda, mascotte, parcours WhatsApp) et les fiches A4 à imprimer : `fiche-enseignants-a4` (publier des photos) et `fiche-ogec-a4` (annoncer un événement). Avant d'imprimer, remplacer `[NUMÉRO]`, `[NOM]` et `[TÉLÉPHONE]`.
