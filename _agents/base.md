Tu es un développeur front-end senior et un designer web exigeant. Crée de A à Z un site vitrine de démonstration complet, moderne et prêt à présenter à des prospects.

\## Contexte

Je suis développeur web indépendant en Seine-et-Marne. Je veux créer un « site témoin », comme une maison témoin, pour montrer aux entreprises de rénovation et aux artisans du bâtiment le type de site que je peux leur livrer pour générer des appels et des demandes de devis qualifiées.

L’entreprise présentée est fictive :

\- Nom : Atelier Rénovation 77

\- Activité : rénovation intérieure, cuisine, salle de bain et agencement

\- Zone : Seine-et-Marne et est de l’Île-de-France

\- Positionnement : entreprise locale, sérieuse, humaine et soigneuse

\- Objectif du site : rassurer les particuliers, montrer les réalisations et transformer les visites en demandes de devis

Le site doit comporter une mention visible mais élégante : « Site de démonstration — entreprise fictive ». Ajoute aussi une balise meta robots noindex, nofollow.

Ne présente jamais de faux avis, de fausses certifications, de faux chiffres ou de fausses garanties comme s’ils appartenaient à une entreprise réelle. Si tu affiches des exemples d’avis ou de réalisations, indique clairement qu’il s’agit d’exemples de démonstration.

\## Stack et méthode

Commence par inspecter le dossier du projet.

\- Si le projet contient déjà une stack fonctionnelle, utilise-la.

\- Si le dossier est vide, crée un projet Astro avec TypeScript et Tailwind CSS.

\- Le site doit être statique, rapide et facile à déployer.

\- Centralise les informations de l’entreprise, les services, les réalisations, les communes et les coordonnées dans un fichier de données ou de configuration facile à modifier pour adapter ensuite le site à un vrai client.

\- N’ajoute pas de backend, de CMS, de base de données ni de dépendances inutiles.

\- Ne me pose pas de questions : prends des décisions raisonnables et termine le site.

\## Pages à créer

Crée au minimum ces pages :

1\. Accueil

2\. Services

3\. Réalisations

4\. L’entreprise

5\. Zone d’intervention

6\. Demande de devis

7\. Mentions légales adaptées à une démonstration

8\. Politique de confidentialité adaptée à une démonstration

\## Page d’accueil

La page d’accueil doit contenir :

\- un en-tête clair avec logo texte, navigation, numéro de téléphone et bouton « Demander un devis » ;

\- une grande section d’accueil avec une belle photo d’intérieur rénové ;

\- le titre : « Votre rénovation, réalisée avec soin en Seine-et-Marne » ;

\- le sous-titre : « Cuisine, salle de bain et rénovation intérieure : découvrez nos réalisations et demandez votre devis en quelques minutes. » ;

\- deux appels à l’action : « Demander un devis » et « Voir nos réalisations » ;

\- une présentation des quatre services : rénovation intérieure, cuisine, salle de bain, agencement et menuiserie ;

\- une sélection de réalisations avec photos, type de travaux, commune et description courte ;

\- une section expliquant le déroulement d’un projet en quatre étapes : premier échange, visite et devis, réalisation des travaux, finitions et livraison ;

\- une section de confiance sans faux chiffres ni fausses certifications ;

\- un aperçu de la zone d’intervention ;

\- un appel à l’action final très visible.

\## Services

Présente chaque service avec :

\- une photo ;

\- une description concrète ;

\- une liste de prestations ;

\- un appel à l’action vers la demande de devis.

Services :

\- rénovation intérieure ;

\- cuisine ;

\- salle de bain ;

\- agencement et menuiserie.

\## Réalisations

Crée une galerie de six projets fictifs mais réalistes, par exemple :

\- rénovation complète d’une salle de bain à Brie-Comte-Robert ;

\- cuisine ouverte à Fontenay-Trésigny ;

\- rénovation d’un séjour à Tournan-en-Brie ;

\- dressing sur mesure à Gretz-Armainvilliers ;

\- salle de bain avec douche à l’italienne à Melun ;

\- rénovation intérieure d’une maison à Coulommiers.

Chaque projet doit indiquer le type de travaux, la commune et une description courte. Ajoute si possible un composant avant/après interactif, simple et accessible.

\## L’entreprise

Présente une entreprise locale et humaine, sa méthode de travail et ses engagements :

\- devis clair et détaillé ;

\- un interlocuteur identifié ;

\- suivi du chantier ;

\- chantier propre ;

\- finitions soignées.

Reste crédible et évite les promesses irréalistes.

\## Zone d’intervention

Présente la Seine-et-Marne et l’est de l’Île-de-France, avec une liste de communes desservies. Évite de créer des dizaines de pages locales répétitives : une page claire et utile suffit pour la démonstration.

\## Formulaire de devis

Crée un formulaire court, qualifiant et très facile à remplir sur mobile :

\- nom ;

\- téléphone ;

\- adresse e-mail ;

\- commune du chantier ;

\- type de travaux ;

\- description du projet ;

\- délai souhaité ;

\- budget envisagé, avec des tranches larges et l’option « Je ne sais pas encore ».

Ajoute une validation côté client, des messages d’erreur compréhensibles et un écran de confirmation après envoi. Comme il s’agit d’une démonstration sans backend, simule l’envoi proprement et indique dans le code, à un endroit évident, où brancher plus tard un service d’envoi d’e-mails ou un webhook.

Utilise des coordonnées fictives évidentes :

\- Téléphone : 01 00 00 00 00

\- E-mail : [contact@example.fr](mailto:contact@example.fr)

Sur mobile, affiche une barre d’action fixe en bas de l’écran avec « Appeler » et « Devis », sans masquer le contenu ni le pied de page.

\## Direction visuelle

Le design doit donner une impression haut de gamme mais accessible, adaptée à une entreprise de rénovation locale.

\- Grandes photos de cuisines, salles de bain et intérieurs rénovés

\- Blanc cassé, anthracite et une couleur d’accent chaleureuse, par exemple terracotta, ocre ou vert profond

\- Typographie élégante et très lisible

\- Beaucoup d’espace

\- Cartes sobres, bordures fines et ombres légères

\- Boutons évidents et zones tactiles confortables

\- Animations discrètes uniquement si elles améliorent l’expérience

\- Aucun dégradé violet ou bleu générique

\- Aucun aspect de template IA bon marché

Utilise des images libres de droits de haute qualité, par exemple depuis Unsplash, avec des URL directes fonctionnelles, des textes alternatifs pertinents et des dimensions adaptées. Vérifie qu’aucune image n’est cassée.

\## Qualité technique

Le site doit être :

\- entièrement responsive, avec une priorité absolue pour le mobile ;

\- rapide à charger ;

\- accessible au clavier ;

\- doté de contrastes suffisants ;

\- structuré avec des balises HTML sémantiques ;

\- optimisé pour le référencement local de base : titres, descriptions, hiérarchie Hn, textes alternatifs et données structurées adaptées, tout en conservant le noindex de démonstration ;

\- sans débordement horizontal ;

\- sans erreur dans la console ;

\- facile à adapter à un vrai client en modifiant les données centralisées.

\## Vérification finale

À la fin :

1\. Lance le build de production et corrige toutes les erreurs.

2\. Vérifie les principales pages en affichage mobile et bureau.

3\. Vérifie la navigation, les liens, les images et le formulaire.

4\. Résume brièvement ce que tu as créé, la stack utilisée et la commande pour lancer le site en local.

Je veux un résultat fini et présentable, pas une maquette incomplète.