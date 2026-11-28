# Site de l'école Saint-Joseph de Maché

Site de l'école (style pastel, mascotte Crayonne) et assistant WhatsApp qui permet aux enseignants, à l'OGEC et aux parents de l'alimenter en un message.

Tout tourne sur Cloudflare dans un seul Worker :

- **Site** : accueil, classes, article, cantine (lien Clic&Miam), agenda + abonnement `.ics`, infos pratiques.
- **Base D1** : classes, membres autorisés, articles, photos, agenda, absences, conversations, alertes (`schema.sql`).
- **R2** : photos. Les originales ne sont servies qu'aux familles qui ont saisi le code de la classe ; le public ne voit que les versions floutées.
- **Webhook WhatsApp** (`/webhook/whatsapp`) : parcours « publier » pour les membres, parcours « absence » pour les parents.

## Ce qui marche déjà

- Toutes les pages, alimentées par la base.
- Albums familles protégés par code (cookie d'un an).
- Publication par WhatsApp : photos + phrase → choix de la classe → choix de la visibilité → article en ligne, avec un bouton « Retirer l'article ».
- Absence : message du parent → choix de la classe → enregistrée et transmise à l'enseignante et aux personnes marquées `recoit_absences`.
- Vérification de la signature Meta sur chaque message reçu.

## Étapes suivantes

1. **Floutage des visages** pour la version publique des photos. D'ici là, les articles publics s'affichent sans photo.
2. **Validation par la directrice** (option) : statut `attente` + bouton de validation.
3. **Événements OGEC par message** (date reconnue dans le texte) et bandeau d'alerte par message.
4. **Notifications** aux familles, aide « Pose ta question », appel aux bénévoles, pré-inscription, coin des enfants.
5. Reprise des contenus de l'ancien site, puis bascule du domaine mache-stjoseph.fr.

## Mise en route

```bash
npm install
npx wrangler d1 create ecole-mache        # copier l'identifiant dans wrangler.toml
npx wrangler r2 bucket create ecole-mache-photos
npm run db:init                           # base locale
npm run dev                               # http://localhost:8787
```

Ajouter les membres (numéro au format international sans « + ») :

```sql
INSERT INTO membres (telephone, nom, role, classe_slug, recoit_absences)
VALUES ('33600000000', 'Mme Martin', 'enseignant', 'cp-ce1', 0);
UPDATE classes SET code_familles = 'CODE-A-CHOISIR' WHERE slug = 'cp-ce1';
```

## WhatsApp (API Cloud de Meta)

1. Créer une appli sur developers.facebook.com, produit WhatsApp, avec le numéro dédié de l'école.
2. Renseigner `WHATSAPP_PHONE_NUMBER_ID` dans `wrangler.toml`, puis les secrets :
   `wrangler secret put WHATSAPP_TOKEN`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`.
3. Webhook : `https://<domaine>/webhook/whatsapp`, abonnement au champ `messages`.
4. Pour prévenir l'équipe d'une absence hors de la fenêtre de 24 h, créer un modèle de message « absence_signalee » (catégorie utilitaire) et l'utiliser à la place du texte libre.

## Déploiement

```bash
npm run db:init:remote
npm run deploy
```
