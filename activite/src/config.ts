/**
 * CONFIGURATION UNIQUE DU SITE — à relire avant la mise en ligne.
 * Toute valeur marquée « PROVISOIRE » doit être remplacée.
 * Une valeur vide ('' ou null) masque l'élément correspondant sur le site.
 */
export const site = {
  /** Marque, toujours en minuscules (logo texte, titres, métadonnées, mentions légales). */
  name: 'jvnr',
  /** Accroche affichée sous la marque et dans les titres. */
  tagline: 'Sites internet pour artisans',
  firstName: 'Julien',
  /** Nom complet : affiché dans les mentions légales. PROVISOIRE : vide tant qu'il n'est pas renseigné. */
  fullName: '',
  city: 'Châtres',
  postalCode: '77610',
  department: 'Seine-et-Marne',
  area: 'Seine-et-Marne et Île-de-France',
  /** Adresse postale de l'éditeur (mentions légales). PROVISOIRE. */
  address: '',

  /** PROVISOIRE : numéro fictif (plage 01 99 réservée par l'ARCEP aux œuvres de fiction). */
  phone: '01 99 00 00 00',
  /** PROVISOIRE : domaine réservé aux exemples (RFC 2606). */
  email: 'contact@exemple.fr',
  /** Nom de domaine (URL canoniques, sitemap, Open Graph). PROVISOIRE : jvnr.fr, à confirmer avant publication. */
  domain: 'https://jvnr.fr',

  /** Immatriculation en cours : laisser vide jusqu'à l'obtention. */
  siren: '',
  siret: '',
  /** Hébergeur (mentions légales) : obligatoire avant publication. PROVISOIRE. */
  host: { name: '', address: '', phone: '' },

  /** Vraie photo de Julien (À propos) : '/images/julien.jpg' déposée dans public/images/. Vide = composition graphique. */
  photo: { src: '', alt: '' },

  /** Réseaux sociaux : seuls les liens renseignés s'affichent. */
  social: [
    { label: 'LinkedIn', url: '' },
    { label: 'Facebook', url: '' },
    { label: 'Instagram', url: '' },
  ],
};

export const offer = {
  /** Prix de l'offre principale, en euros. */
  price: 1490,
  /** Mention fiscale affichée à côté du prix. PROVISOIRE : à confirmer selon le régime (franchise en base de TVA ou non). */
  priceNote: 'Prix net, TVA non applicable (art. 293 B du CGI) — mention à confirmer',
  pages: '5 à 7 pages',
  /** Conditions de paiement. PROVISOIRE : texte à remplacer, rien n'est affiché comme engagement tant qu'il est vide. */
  paymentTerms: '',
  /** Délai moyen de réalisation. Vide = aucun délai n'est promis sur le site. */
  typicalDelay: '',
};

export const maintenance = {
  /** Mettre false pour masquer complètement l'option. */
  enabled: true,
  /** Prix mensuel en euros ; null = « sur devis ». PROVISOIRE. */
  pricePerMonth: null as number | null,
  /** Contenu de l'option. PROVISOIRE : à ajuster. */
  includes: [
    'Mises à jour techniques et surveillance du site',
    'Petites modifications de contenu (photos, textes, horaires)',
    'Sauvegardes',
  ],
};

/**
 * Les quatre sites témoins. PROVISOIRE : URL locales des serveurs de démonstration,
 * à remplacer par les adresses publiques.
 */
export const demoUrls = {
  renovation: 'http://localhost:4321/', // THEME=carnet
  paysage: 'http://localhost:4322/', // THEME=paysage
  electricite: 'http://localhost:4323/', // THEME=electricite
  terrassement: 'http://localhost:4324/', // THEME=terrassement
};

/**
 * Formulaire de contact : URL d'un webhook ou d'un service d'envoi (Formspree, n8n, Make, API maison…).
 * Vide = envoi simulé (rien n'est transmis, un message le signale). Penser à ajouter son domaine
 * à connect-src dans nginx.conf.
 */
export const formEndpoint = '';
