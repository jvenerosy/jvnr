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

Images : une URL `https://…` ou un fichier déposé dans `public/images/` et référencé `/images/nom.jpg`, toujours avec un `alt`.
Le build **refuse** un contenu invalide (téléphone, e-mail, prix, image, alt manquant) avec un message qui indique le fichier et l'entrée.

## Créer une copie pour un nouveau client

1. Copier le dépôt (« Use this template » sur GitHub ou copie du dossier).
2. Modifier `content/*.json` ; vider `demoNotice` et passer `noindex` à `false` pour un vrai site.
3. Couleurs et polices : le bloc `@theme` en haut de `src/styles/global.css` (8 variables).
4. Logo : chemin d'image dans `logo` (`entreprise.json`) ; vide = nom en texte.
5. Domaine : `site` dans `astro.config.mjs`.
6. Brancher l'envoi du formulaire : fonction `submitQuote` dans `src/pages/devis.astro` (et domaine du service dans `connect-src` de `nginx.conf`).

## Déploiement Coolify

Le `Dockerfile` construit le site (tests compris : un contenu invalide bloque le déploiement) et le sert avec nginx (`nginx.conf` : CSP, en-têtes de sécurité, cache des assets).
Dans Coolify : nouvelle ressource depuis le dépôt GitHub, build pack **Dockerfile**, port **80**. Aucune variable d'environnement.
