# Site vitrine artisan — template (démo : Atelier Rénovation 77)

Site statique Astro + Tailwind, 8 pages, sans backend. Brief d'origine : `_agents/base.md`.

## Quatre templates, un seul code

Le template est choisi **au build** par la variable d'environnement `THEME`. Elle choisit à la fois la mise en page/les couleurs/les polices et le dossier de contenu.

| `THEME` | Démo | Dossier de contenu | Mise en page (`src/lib/theme.ts`) |
|---|---|---|---|
| `carnet` (défaut, ou variable absente) | Atelier Rénovation 77, rénovation | `content/` | hero split, services index, réalisations asym, étapes frise, zone colonnes, angles 2px |
| `paysage` | Morvelle Paysage, paysagiste | `demos/paysage/` | hero photo-label, services photo-bands, réalisations strip (bandeau défilant), frise, zone paragraphe, angles droits |
| `electricite` | Courtel Électricité, électricien | `demos/electricite/` | hero type-grid, services spec-table, réalisations fiches, étapes checklist, zone tableau, angles droits |
| `terrassement` | Brézac Terrassement & Maçonnerie | `demos/terrassement/` | hero coupe, services strata (exactement 4 services), réalisations rows, frise verticale, zone colonnes, angles droits |

```sh
npm run dev                          # carnet, http://localhost:4321
THEME=paysage npm run dev            # Morvelle Paysage
THEME=electricite npm run build      # site statique de Courtel Électricité dans dist/
THEME=terrassement npx astro dev --port 4324 --ignore-lock   # plusieurs thèmes en même temps : un port chacun + --ignore-lock
```

Un `THEME` inconnu (ou sans dossier de contenu) bloque le build. Où se trouve quoi :
- options de mise en page de chaque thème : `src/lib/theme.ts` ; sections de l'accueil : `src/components/home/` et `src/components/Steps.astro` ;
- couleurs et polices des trois templates de démo : `src/styles/themes.css` (bloc `html[data-theme="…"]`), le carnet garde les valeurs de `src/styles/global.css` ;
- contenu : les mêmes 7 fichiers JSON dans `content/` (carnet) et dans chaque `demos/<thème>/`.

Pour un **vrai client** parti d'un template de démo : copier le dépôt, recopier `demos/<thème>/*.json` dans `content/`, puis builder avec `THEME=<thème>`. Ou garder le thème par défaut et remplacer le contenu, comme avant. Le back office (Pages CMS) modifie toujours `content/`.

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
| `services.json` | services : titre, textes, prestations, image, `icon` facultatif (nom Lucide, ex. `paint-roller`), `priceFrom` (euros entiers, ou `null` pour masquer) |
| `realisations.json` | réalisations : titre, type, commune, description, image |
| `zones.json` | secteurs et communes desservies |
| `methode.json` | étapes du projet et engagements, chacun avec une `icon` Lucide facultative |
| `devis.json` | choix « délai » et « budget » du formulaire |
| `libelles.json` | titres de sections, boutons, libellés et messages d'erreur du formulaire, textes des pages intérieures, propres au métier ; `{name}`, `{area}` et `{tagline}` y sont remplacés |

Icônes : [Lucide](https://lucide.dev/icons) (paquet `lucide-static`), SVG inline au build par `src/components/Icon.astro`, aucun JavaScript ; nom inconnu ou vide = icône par défaut.

Images : une URL `https://…` ou un fichier déposé dans `public/images/` et référencé `/images/nom.jpg`, toujours avec un `alt`. Le comparateur avant/après (`beforeAfter`) reste masqué tant que les deux photos de la même pièce ne sont pas renseignées.
Le build **refuse** un contenu invalide (téléphone, e-mail, prix, image, alt manquant, libellé manquant dans `libelles.json`, autre chose que 4 services pour le thème `terrassement`) avec un message qui indique le fichier et l'entrée.

## Créer une copie pour un nouveau client

1. Copier le dépôt (« Use this template » sur GitHub ou copie du dossier).
2. Modifier `content/*.json` ; vider `demoNotice` et passer `noindex` à `false` pour un vrai site.
3. Couleurs : variables `:root` en haut de `src/styles/global.css` (surtout `--c-ground`, `--c-accent`, `--c-accent-ink`, `--c-band`) ; revérifier les contrastes AA indiqués en commentaire.
   Polices : toutes sous SIL Open Font License 1.1, woff2 (sous-ensemble latin, Fontsource) auto-hébergés dans `public/fonts/` avec leur licence (`public/fonts/OFL-*.txt`, à garder à côté des fichiers) : redistribuables librement avec chaque copie.
   - carnet : Source Serif 4 (titres) + Hanken Grotesk (texte) ;
   - paysage : Young Serif (titres) + Hanken Grotesk ;
   - electricite : Archivo variable (titres condensés et texte) + Martian Mono (chiffres, libellés) ;
   - terrassement : Hepta Slab (titres) + Public Sans (texte).
   Pour en changer : `@font-face` et `--font-serif`/`--font-sans` (`global.css` pour le carnet, `themes.css` pour les autres), plus la liste `fonts` du thème dans `src/lib/theme.ts` (préchargement).
4. Logo : chemin d'image dans `logo` (`entreprise.json`) ; vide = nom en texte.
5. Domaine : `site` dans `astro.config.mjs`.
6. Brancher l'envoi du formulaire : fonction `submitQuote` dans `src/pages/devis.astro` (et domaine du service dans `connect-src` de `nginx.conf`).

## Déploiement Coolify

Le `Dockerfile` construit le site (tests compris : un contenu invalide bloque le déploiement) et le sert avec nginx (`nginx.conf` : CSP, en-têtes de sécurité, cache des assets).
Dans Coolify : nouvelle ressource depuis le dépôt GitHub, build pack **Dockerfile**, port **80**.
- Carnet : aucune variable d'environnement.
- Autre template : dans **Environment Variables**, ajouter `THEME` = `paysage`, `electricite` ou `terrassement` en cochant **Build Variable** (Coolify la passe alors en `--build-arg` ; le `Dockerfile` la lit avec `ARG THEME`). Redéployer après tout changement de la variable.
- Pour montrer les trois démos en même temps : trois ressources Coolify sur le même dépôt et la même branche, chacune avec sa valeur de `THEME` et son domaine.

Équivalent en local : `docker build --build-arg THEME=paysage -t demo-paysage . && docker run -p 8080:80 demo-paysage`.

## Back office client (Pages CMS)

Le client modifie son contenu sur [app.pagescms.org](https://app.pagescms.org) (service hébergé, gratuit) : formulaires en français, connexion par e-mail, aucun compte GitHub. Chaque enregistrement crée un commit sur le dépôt et Coolify redéploie le site. Si une saisie est invalide, le build échoue et l'ancienne version reste en ligne.
Les champs, libellés et règles (téléphone, e-mail, prix, photos + description) sont dans `.pages.yml`. Les photos envoyées vont dans `public/images/`.

Brancher une nouvelle copie du template :
1. Créer le dépôt du client sur le GitHub du propriétaire (copie de ce template).
2. Sur app.pagescms.org, se connecter avec le compte GitHub du propriétaire. À la première connexion, installer l'application GitHub « Pages CMS » ; ensuite, ajouter chaque nouveau dépôt client à cette installation (GitHub → Settings → Applications → Pages CMS → Configure → Repository access).
3. Dans Pages CMS, ouvrir le dépôt et la branche de production : `.pages.yml` est lu automatiquement, vérifier que les sept rubriques apparaissent.
4. **Collaborators** → **Invite collaborator** → adresse e-mail du client. Il reçoit un e-mail d'invitation et se connecte avec cette adresse, sans compte GitHub. Pour retirer l'accès : même écran, supprimer le collaborateur.
5. Dans Coolify, vérifier que le déploiement automatique sur push est activé pour cette branche.

Limites de l'offre gratuite : pas de rôles fins (un collaborateur peut modifier tout le contenu décrit dans `.pages.yml`) ; l'offre Pro (29 USD/mois par projet) ajoute les rôles. Option : Pages CMS est open source et peut être auto-hébergé sur Coolify si besoin un jour.

À garder en tête : si on ajoute une clé dans `content/*.json`, il faut la décrire dans `.pages.yml` (sinon elle reste conservée mais n'est pas modifiable). Les regex téléphone/e-mail de `.pages.yml` sont vérifiées par `npm test` contre celles du build.
`npm test` vérifie aussi le contenu de chaque thème et lance un build réel des quatre thèmes (`tests/themes.test.ts`, quelques secondes).

## Contrastes (AA, texte ≥ 4.5:1)

Calculés pour chaque paire texte/fond utilisée ; valeurs en commentaire dans `src/styles/themes.css`.

| Paire | paysage | electricite | terrassement |
|---|---|---|---|
| texte / fond | 13.1 | 15.8 | 12.0 |
| texte secondaire / fond | 6.2 | 7.0 | 6.1 |
| liens et focus / fond | 6.1 | 5.6 | 6.0 |
| texte / bande sombre | 10.5 | 15.8 | 12.7 |
| texte secondaire / bande | 7.9 | 8.8 | 8.3 |
| liens / bande | 6.5 | 6.7 | 6.9 |
| autres | texte sur aplat jaune 8.0 (le jaune n'est jamais du texte sur fond clair) | texte sur aplat orange 4.9 | texte sur gravier 7.9, sur argile 5.4 |
