// Textes du site : exemples, offre, méthode, FAQ, choix du formulaire.
// Les coordonnées, prix et URL sont dans src/config.ts.
import { offer, hosting, maintenance } from '../config.ts';
import { demos, demoPath } from '../demos.ts';

/** 1490 → « 1 490 € » (espace insécable fine, comme en typographie française). */
export const euros = (n: number) => `${n.toLocaleString('fr-FR')}\u00a0€`;

export type Example = {
  id: keyof typeof demos;
  trade: string;
  /** Nom de l'entreprise fictive du site témoin. */
  demoName: string;
  goal: string;
  audience: string;
  highlights: string[];
  quotePath: string;
  url: string;
  desktop: string;
  mobile: string;
};

export const examples: Example[] = [
  {
    id: 'renovation',
    trade: 'Rénovation généraliste',
    demoName: 'Atelier Rénovation 77',
    goal: 'Montrer des pièces terminées pour donner envie de confier toute une rénovation.',
    audience: 'Propriétaires qui refont une cuisine, une salle de bain ou un appartement entier, et comparent plusieurs entreprises.',
    highlights: ['Réalisations par type de pièce', 'Services avec prix « à partir de »', 'Étapes du chantier expliquées', 'Communes desservies'],
    quotePath: 'Le visiteur choisit le type de travaux, indique la commune du chantier, son délai et une tranche de budget, avec « Je ne sais pas encore » toujours possible.',
    url: demoPath('renovation'),
    desktop: '/images/exemples/carnet-bureau.webp',
    mobile: '/images/exemples/carnet-mobile.webp',
  },
  {
    id: 'terrassement',
    trade: 'Maçonnerie et terrassement',
    demoName: 'Brézac Terrassement & Maçonnerie',
    goal: 'Rassurer sur des travaux lourds : moyens, méthode et zone d’intervention.',
    audience: 'Particuliers qui construisent ou agrandissent, et constructeurs qui cherchent un sous-traitant fiable.',
    highlights: ['Quatre métiers présentés comme des couches de chantier', 'Chantiers en lignes avec commune', 'Déroulé vertical du chantier', 'Secteurs en colonnes'],
    quotePath: 'La demande porte sur la commune du terrain et invite à préciser la nature du projet (extension, maison, mur, allée…), la surface et l’accès au terrain.',
    url: demoPath('terrassement'),
    desktop: '/images/exemples/terrassement-bureau.webp',
    mobile: '/images/exemples/terrassement-mobile.webp',
  },
  {
    id: 'electricite',
    trade: 'Électricité',
    demoName: 'Courtel Électricité',
    goal: 'Inspirer confiance sur un métier technique, avec un langage clair.',
    audience: 'Particuliers en rénovation ou en mise en sécurité, et petits commerces.',
    highlights: ['Prestations en tableau lisible', 'Fiches d’intervention', 'Étapes en liste de contrôle', 'Zone d’intervention en tableau'],
    quotePath: 'Le visiteur indique le type d’intervention et peut signaler une panne urgente ; on lui demande logement ou commerce, année de construction et symptômes.',
    url: demoPath('electricite'),
    desktop: '/images/exemples/electricite-bureau.webp',
    mobile: '/images/exemples/electricite-mobile.webp',
  },
  {
    id: 'paysage',
    trade: 'Paysagisme',
    demoName: 'Morvelle Paysage',
    goal: 'Faire parler les photos de jardins et vendre la création autant que l’entretien.',
    audience: 'Propriétaires de maisons avec jardin, en création ou en entretien régulier.',
    highlights: ['Grandes photos de jardins', 'Services en bandes photographiques', 'Réalisations en bandeau défilant', 'Saisons et entretien'],
    quotePath: 'Le délai se choisit à la saison ; la demande invite à décrire le jardin : surface approximative, état actuel, ce qu’il faut planter, tailler ou poser.',
    url: demoPath('paysage'),
    desktop: '/images/exemples/paysage-bureau.webp',
    mobile: '/images/exemples/paysage-mobile.webp',
  },
];

/** Contenu de l'offre principale. */
export const offerItems = [
  { title: '5 à 7 pages', text: 'Accueil, services, réalisations, entreprise, zone d’intervention, demande de devis, mentions légales.' },
  { title: 'Un design à votre image', text: 'Couleurs, typographie et mise en page choisies pour votre métier, pas un modèle générique.' },
  { title: 'Pensé d’abord pour le téléphone', text: 'Bouton d’appel toujours visible, textes lisibles, formulaire facile à remplir au pouce.' },
  { title: 'Services et réalisations', text: 'Chaque prestation expliquée simplement, vos chantiers en photos avec la commune.' },
  { title: 'Avis clients', text: 'Vos vrais avis mis en avant, avec le prénom et la commune du client s’il est d’accord.' },
  { title: 'Zone d’intervention', text: 'Les communes et secteurs où vous travaillez, pour que le visiteur sache tout de suite si vous venez chez lui.' },
  { title: 'Formulaire de demande de devis', text: 'Type de travaux, commune, délai, budget : vous recevez des demandes déjà qualifiées.' },
  { title: 'Bases du référencement local', text: 'Titres, descriptions, données structurées et pages pensées pour les recherches « métier + ville ».' },
  { title: 'Hébergement et domaine .fr (1re année)', text: 'Hébergement standard et nom de domaine .fr inclus la première année, enregistré à votre nom.' },
  { title: 'Mise en ligne', text: 'Installation, branchement du nom de domaine et vérifications finales.' },
];

/** Section « Ce dont j'ai besoin de votre part ». */
export const needs = [
  'Votre logo, si vous en avez un',
  'Des photos de chantiers (même prises au téléphone, je fais le tri)',
  'La liste de vos services',
  'Votre zone d’intervention',
  'Quelques avis de clients',
  'Vos coordonnées et vos horaires',
];

/** Options : prix volontairement absents, chiffrés sur devis. */
export const options = [
  { icon: 'file-plus', title: 'Pages supplémentaires', text: 'Une page par service, par ville importante ou par type de chantier.' },
  { icon: 'pen-line', title: 'Rédaction des textes', text: 'Je rédige à partir d’un échange avec vous, au lieu de partir de vos notes.' },
  { icon: 'shopping-cart', title: 'Site marchand ou fonctionnalités spécifiques', text: 'Prise de rendez-vous, espace client, catalogue… étudiés au cas par cas.' },
];

/** Accueil : ce que le site doit faire. */
export const siteJobs = [
  { icon: 'shield-check', title: 'Rassurer', text: 'Qui vous êtes, depuis quand, où vous travaillez. Un visiteur qui ne vous connaît pas doit pouvoir vous faire confiance en une minute.' },
  { icon: 'images', title: 'Montrer les chantiers', text: 'Des photos de vrais travaux, avec la commune. C’est souvent ce qui décide un client.' },
  { icon: 'list-checks', title: 'Expliquer les services', text: 'Ce que vous faites, ce que vous ne faites pas, en mots simples.' },
  { icon: 'map-pin', title: 'Afficher la zone', text: 'Le visiteur doit savoir tout de suite si vous intervenez chez lui.' },
  { icon: 'phone-call', title: 'Faciliter l’appel ou le devis', text: 'Un bouton d’appel toujours à portée de pouce et un formulaire court qui vous donne les bonnes informations.' },
];

/** Accueil : le projet en quatre étapes. */
export const homeSteps = [
  { title: 'Échange et découverte', text: 'On parle de votre entreprise, de vos clients et du type de chantiers que vous voulez attirer.' },
  { title: 'Maquette et contenus', text: 'Je propose la structure et une première maquette ; on rassemble photos, textes et avis.' },
  { title: 'Création du site', text: 'Je construis le site, page par page, et vous le montre avant la mise en ligne.' },
  { title: 'Mise en ligne et prise en main', text: 'Le site est publié sur votre nom de domaine et je vous montre comment le faire vivre.' },
];

/** Page Méthode : six étapes. */
export const methodSteps = [
  { title: 'Échange de découverte', text: 'Un premier échange par téléphone, visio ou e-mail pour comprendre votre activité, vos clients, votre zone et ce qui vous amène du travail aujourd’hui. Je vous dis franchement si un site peut vous aider.' },
  { title: 'Choix de la structure et des contenus', text: 'On décide ensemble des pages, des services à mettre en avant et des chantiers à montrer. Je vous donne une liste claire de ce qu’il me faut.' },
  { title: 'Création du site', text: 'Je réalise le design et le site complet. Vous voyez une version en ligne privée, sur ordinateur comme sur téléphone.' },
  { title: 'Relecture et ajustements', text: 'Vous relisez, vous corrigez, vous posez vos questions. On ajuste jusqu’à ce que le site vous ressemble.' },
  { title: 'Mise en ligne', text: 'Publication sur votre nom de domaine, vérification des formulaires, des liens et de l’affichage mobile.' },
  { title: 'Prise en main', text: 'Je vous montre comment ajouter une réalisation ou modifier un texte. Si vous préférez ne pas y toucher, la maintenance existe en option.' },
];

export const faq = [
  { q: 'Je n’ai pas de belles photos, est-ce un problème ?', a: 'Non. Des photos prises au téléphone sur vos chantiers suffisent souvent : je les trie, les recadre et choisis les plus parlantes. Il vaut mieux de vraies photos de vos travaux que des images de banque.' },
  { q: 'Je n’ai pas le temps d’écrire les textes.', a: 'Je pars d’un échange avec vous et je vous propose des textes à relire. La rédaction complète peut être ajoutée en option si vous ne voulez rien écrire du tout.' },
  { q: 'Pourrai-je modifier le site moi-même ?', a: 'Oui pour l’essentiel : ajouter une réalisation, changer un texte ou un numéro. Je vous montre comment faire à la mise en ligne.' },
  { q: 'Est-ce que vous garantissez la première place sur Google ?', a: 'Non, et personne ne peut le garantir honnêtement. Je mets en place les bases du référencement local (pages claires, titres, zone d’intervention, données structurées) qui aident Google à comprendre ce que vous faites et où.' },
  { q: 'Le site m’appartient-il ?', a: 'Le nom de domaine est enregistré à votre nom. Les conditions de livraison et de propriété du site sont écrites noir sur blanc dans le devis.' },
  {
    q: 'La maintenance est-elle obligatoire ?',
    a: `Non. Avec la maintenance optionnelle à ${euros(maintenance.pricePerMonth ?? 59)}/mois, les mises à jour, petites modifications, sauvegardes ainsi que la gestion et le coût des renouvellements de l’hébergement standard et du domaine .fr sont inclus. Sans maintenance, le forfait hébergement standard, domaine .fr et gestion des renouvellements coûte ${euros(hosting.renewalPerYear)}/an à partir de la deuxième année.`,
  },
  {
    q: 'Quel est le délai habituel et comment se fait le paiement ?',
    a: `Le délai habituel est de ${offer.typicalDelay}. Le règlement se fait en deux fois : 50 % à la commande et 50 % à la mise en ligne (soit ${euros(offer.price / 2)} à la commande et ${euros(offer.price / 2)} à la mise en ligne pour l’offre principale), par virement bancaire ou PayPal.`,
  },
  { q: 'Vous travaillez seulement en Seine-et-Marne ?', a: 'Non. Je suis basé à Châtres, en Seine-et-Marne, mais j’accompagne des artisans et des entreprises du bâtiment partout en France, à distance. Les échanges se font par e-mail, téléphone ou visio, et vous m’envoyez simplement vos photos et vos textes à distance.' },
];

/** Choix du formulaire de contact. */
export const formOptions = {
  situations: [
    { value: 'pas-de-site', label: 'Je n’ai pas de site' },
    { value: 'a-refaire', label: 'Mon site est à refaire' },
    { value: 'a-ameliorer', label: 'Mon site est à améliorer' },
    { value: 'autre', label: 'Autre projet' },
  ],
  delays: [
    { value: 'rapide', label: 'Le plus tôt possible' },
    { value: '1-3-mois', label: 'Dans 1 à 3 mois' },
    { value: 'plus-tard', label: 'Plus tard' },
    { value: 'renseignement', label: 'Je me renseigne' },
  ],
  budgets: [
    { value: 'offre', label: `L’offre à ${euros(offer.price)}` },
    { value: 'plus', label: 'Plus, avec des options' },
    { value: 'moins', label: `Moins de ${euros(offer.price)}` },
    { value: 'ne-sait-pas', label: 'Je ne sais pas encore' },
  ],
};
