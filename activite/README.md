# jvnr — sites internet pour artisans (site de l’activité de Julien)

Site statique Astro + Tailwind (8 pages + 404, sitemap, robots). Brief : `../_agents/main.md`.
Projet indépendant du template d’artisan situé à la racine du dépôt.

```sh
cd activite
npm install && (cd .. && npm install)   # le template de la racine sert aux démos
npm run demos                # construit les 4 sites témoins dans public/exemples/<slug>/
npm run dev -- --port 4330   # http://localhost:4330 (démos comprises, une fois `npm run demos` lancé)
npm test                     # formulaire, réécriture des chemins des démos
npm run build                # démos + site, statique dans dist/
npm run test:links           # après le build : aucun lien interne cassé (site + démos)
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
| `src/config.ts` | **configuration unique** : marque (`jvnr`, en minuscules) et accroche, prénom, coordonnées, domaine, SIREN/SIRET, hébergeur, photo, réseaux sociaux, prix de l’offre, mention TVA, conditions de paiement, délai, maintenance (prix, contenu, affichage), URL d’envoi du formulaire |
| `src/demos.ts` | sites témoins : slug → thème du template |
| `src/data/contenu.ts` | textes : exemples, contenu de l’offre, besoins, options, étapes, FAQ, choix du formulaire |
| `src/styles/global.css` | palette (variables `:root`, contrastes AA en commentaire) et polices (OFL, `public/fonts/`) |
| `public/images/exemples/` | captures des sites témoins (1440×900 et 390×844 @2x) |

Une valeur vide dans `src/config.ts` masque l’élément ; dans les pages légales elle s’affiche comme « [… : à compléter] » surligné.

## Formulaire

Validation dans `src/lib/contact.ts` (testée). Envoi : `sendRequest()` dans `src/pages/contact.astro`, qui poste le JSON vers `formEndpoint` (`src/config.ts`). Tant que `formEndpoint` est vide, l’envoi est **simulé** et l’écran de confirmation l’indique. Ajouter le domaine du service à `connect-src` dans `nginx.conf`, et revalider côté serveur.

## À remplacer avant publication

- `site.phone` (01 99 00 00 00, numéro fictif), `site.email` (contact@exemple.fr), `site.domain` (https://jvnr.fr : domaine du propriétaire, à confirmer avant publication)
- `site.fullName`, `site.address`, `site.siren`, `site.siret`, `site.host` (hébergeur) : vides
- `offer.priceNote` : mention TVA à confirmer ; `offer.paymentTerms`, `offer.typicalDelay` : vides
- `maintenance.pricePerMonth` (null = « Sur devis ») et `maintenance.includes` : provisoires
- `site.photo` : vraie photo de Julien (sinon composition graphique)
- `site.social` : liens vides = masqués
- Politique de confidentialité : service d’envoi du formulaire, durée de conservation (3 ans proposée) à valider

## Déploiement (Coolify)

Build pack **Dockerfile**, Base Directory `/` (racine du dépôt), Dockerfile Location `/activite/Dockerfile`, port **80**. Les tests (dont les liens internes du build complet) bloquent le déploiement s’ils échouent.
