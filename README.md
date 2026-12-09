# Site vitrine artisan — template (démo : Atelier Rénovation 77)

Site statique Astro + Tailwind, 8 pages, sans backend. Brief d'origine : `_agents/base.md`.

## Lancer en local

```sh
npm install
npm run dev        # http://localhost:4321
npm test           # validation du formulaire et du contenu
npm run build      # site statique dans dist/
```

## Modifier le contenu (sans toucher au code)

Tout le contenu est dans `content/` :

| Fichier | Contenu |
|---|---|
| `entreprise.json` | nom, téléphone, e-mail, zone, textes d'accueil, images, logo, mentions légales, `noindex`, mention démo |
| `services.json` | services : titre, textes, prestations, image, `priceFrom` (euros entiers, ou `null` pour masquer) |
| `realisations.json` | réalisations : titre, type, commune, description, image |
| `zones.json` | secteurs et communes desservies |
| `methode.json` | étapes du projet et engagements |
| `devis.json` | choix « délai » et « budget » du formulaire |

Images : une URL `https://…` ou un fichier déposé dans `public/images/` et référencé `/images/nom.jpg`, toujours avec un `alt`. Le comparateur avant/après (`beforeAfter`) reste masqué tant que les deux photos de la même pièce ne sont pas renseignées.
Le build **refuse** un contenu invalide (téléphone, e-mail, prix, image, alt manquant) avec un message qui indique le fichier et l'entrée.

## Créer une copie pour un nouveau client

1. Copier le dépôt (« Use this template » sur GitHub ou copie du dossier).
2. Modifier `content/*.json` ; vider `demoNotice` et passer `noindex` à `false` pour un vrai site.
3. Couleurs : variables `:root` en haut de `src/styles/global.css` (surtout `--c-ground`, `--c-accent`, `--c-accent-ink`, `--c-band`) ; revérifier les contrastes AA indiqués en commentaire.
   Polices : Source Serif 4 (titres, axes graisse et taille optique) et Hanken Grotesk (texte), woff2 variables auto-hébergés dans `public/fonts/` sous SIL Open Font License 1.1 (`public/fonts/OFL-*.txt`, à garder à côté des fichiers) : redistribuables librement avec chaque copie. Pour en changer : les deux `@font-face` et `--font-serif`/`--font-sans` dans `src/styles/global.css`, plus les deux `preload` de `src/layouts/Base.astro`.
4. Logo : chemin d'image dans `logo` (`entreprise.json`) ; vide = nom en texte.
5. Domaine : `site` dans `astro.config.mjs`.
6. Brancher l'envoi du formulaire : fonction `submitQuote` dans `src/pages/devis.astro` (et domaine du service dans `connect-src` de `nginx.conf`).

## Déploiement Coolify

Le `Dockerfile` construit le site (tests compris : un contenu invalide bloque le déploiement) et le sert avec nginx (`nginx.conf` : CSP, en-têtes de sécurité, cache des assets).
Dans Coolify : nouvelle ressource depuis le dépôt GitHub, build pack **Dockerfile**, port **80**. Aucune variable d'environnement.

## Back office client (Pages CMS)

Le client modifie son contenu sur [app.pagescms.org](https://app.pagescms.org) (service hébergé, gratuit) : formulaires en français, connexion par e-mail, aucun compte GitHub. Chaque enregistrement crée un commit sur le dépôt et Coolify redéploie le site. Si une saisie est invalide, le build échoue et l'ancienne version reste en ligne.
Les champs, libellés et règles (téléphone, e-mail, prix, photos + description) sont dans `.pages.yml`. Les photos envoyées vont dans `public/images/`.

Brancher une nouvelle copie du template :
1. Créer le dépôt du client sur le GitHub du propriétaire (copie de ce template).
2. Sur app.pagescms.org, se connecter avec le compte GitHub du propriétaire. À la première connexion, installer l'application GitHub « Pages CMS » ; ensuite, ajouter chaque nouveau dépôt client à cette installation (GitHub → Settings → Applications → Pages CMS → Configure → Repository access).
3. Dans Pages CMS, ouvrir le dépôt et la branche de production : `.pages.yml` est lu automatiquement, vérifier que les six rubriques apparaissent.
4. **Collaborators** → **Invite collaborator** → adresse e-mail du client. Il reçoit un e-mail d'invitation et se connecte avec cette adresse, sans compte GitHub. Pour retirer l'accès : même écran, supprimer le collaborateur.
5. Dans Coolify, vérifier que le déploiement automatique sur push est activé pour cette branche.

Limites de l'offre gratuite : pas de rôles fins (un collaborateur peut modifier tout le contenu décrit dans `.pages.yml`) ; l'offre Pro (29 USD/mois par projet) ajoute les rôles. Option : Pages CMS est open source et peut être auto-hébergé sur Coolify si besoin un jour.

À garder en tête : si on ajoute une clé dans `content/*.json`, il faut la décrire dans `.pages.yml` (sinon elle reste conservée mais n'est pas modifiable). Les regex téléphone/e-mail de `.pages.yml` sont vérifiées par `npm test` contre celles du build.
