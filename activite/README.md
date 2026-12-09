# jvnr — sites internet pour artisans (site de l’activité de Julien)

Site statique Astro + Tailwind (8 pages + 404, sitemap, robots, `llms.txt`) servi par un micro-serveur Node 24 sans dépendance (`server.mjs`). Brief : `../_agents/main.md`.
Projet indépendant du template d’artisan situé à la racine du dépôt.

```sh
cd activite
npm install && (cd .. && npm install)   # le template de la racine sert aux démos
npm run demos                # construit les 4 sites témoins dans public/exemples/<slug>/
npm run dev -- --port 4330   # http://localhost:4330 (démos comprises, une fois `npm run demos` lancé)
npm test                     # formulaire, réécriture des démos, micro-serveur anti-bot/Telegram
npm run build                # démos + site, statique dans dist/
npm run test:links           # après le build : aucun lien interne cassé (site + démos)
npm run test:seo             # après le build : JSON-LD, llms.txt, sitemap, robots
node server.mjs              # serveur de production local sur http://0.0.0.0:3000
```

## Sites témoins

Les 4 démos sont construites avec le template de la racine du dépôt (`THEME=carnet|paysage|electricite|terrassement`)
et servies sous `/exemples/renovation/`, `/exemples/paysage/`, `/exemples/electricite/`, `/exemples/terrassement/`
(`src/demos.ts`, `scripts/build-demos.mjs`). Astro reçoit le sous-chemin (`BASE`) pour ses propres fichiers ;
`scripts/rewrite-base.mjs` préfixe ensuite les liens écrits en dur dans le template (nav, polices, images, formulaire).
Le bandeau de démonstration affiche « ← Retour à jvnr » (`BACK_URL`). Après une modification du template ou de
`demos/`, relancer `npm run demos`.

## Où modifier quoi

| Fichier | Contenu |
|---|---|
| `src/config.ts` | **configuration unique** : marque (`jvnr`, en minuscules) et accroche, prénom, coordonnées, domaine, SIREN/SIRET, hébergeur, photo, réseaux sociaux, prix de l’offre, mention TVA, conditions de paiement, délai, maintenance (prix, contenu, affichage), URL d’envoi du formulaire (`formEndpoint = '/api/contact'`) |
| `server.mjs` | micro-serveur Node 24 (zéro dépendance) : fichiers statiques de `dist/`, en-têtes de sécurité, `GET /api/contact-token` et `POST /api/contact` (anti-bot + notification Telegram) |
| `src/demos.ts` | sites témoins : slug → thème du template |
| `src/data/contenu.ts` | textes : exemples, contenu de l’offre, besoins, options, étapes, FAQ, choix du formulaire |
| `src/styles/global.css` | palette (variables `:root`, contrastes AA en commentaire) et polices (OFL, `public/fonts/`) |
| `public/llms.txt` | résumé structuré factuel pour moteurs IA (GEO) |
| `public/images/exemples/` | captures des sites témoins (1440×900 et 390×844 @2x) |

Une valeur vide dans `src/config.ts` masque l’élément ; dans les pages légales elle s’affiche comme « [… : à compléter] » surligné.

## Formulaire et anti-bot (`server.mjs`)

- Validation partagée dans `src/lib/contact.ts` (client et serveur).
- `GET /api/contact-token` délivre un jeton signé HMAC-SHA256 à usage unique (`ts.nonce.sig`).
- `POST /api/contact` applique : vérification stricte d’`Origin`, `Content-Type: application/json`, taille max 16 Ko, honeypot `website` (200 silencieux), jeton signé à usage unique (délai humain ≥ 3 s, TTL 2 h), rate-limiting en mémoire (3 / 15 min et 10 / 24 h par IP, 30 / h global), revalidation serveur complète, puis envoi vers l’API Telegram.
- Si `formEndpoint` est vidé dans `src/config.ts`, le formulaire passe en mode simulé.

## Reste à compléter (optionnel / après immatriculation)

- `site.siren`, `site.siret` : à renseigner après immatriculation de la micro-entreprise
- `site.photo` : vraie photo de Julien (sinon composition graphique)
- `site.social` : liens vides = masqués
- `offer.paymentTerms`, `offer.typicalDelay`, `maintenance.pricePerMonth` : optionnels

## Déploiement (Coolify)

- Build pack : **Dockerfile**
- Base Directory : `/` (racine du dépôt)
- Dockerfile Location : `/activite/Dockerfile`
- Port exposé : **`3000`** (`PORT=3000`, utilisateur non-root `node`, healthcheck `http://127.0.0.1:3000/`)
- Variables d’environnement à configurer dans Coolify :
  - `TELEGRAM_BOT_TOKEN` (requis) : jeton du bot Telegram
  - `TELEGRAM_CHAT_ID` (requis) : identifiant du chat destinataire
  - `FORM_TOKEN_SECRET` (optionnel) : secret HMAC dédié pour signer les jetons du formulaire (sinon dérivé de `TELEGRAM_BOT_TOKEN`)
  - `ALLOWED_ORIGIN` (optionnel) : origines supplémentaires autorisées en plus de `https://jvnr.fr` (séparées par des virgules)

Les tests (`npm test`, `npm run test:links`, `npm run test:seo`) bloquent le déploiement s’ils échouent.
