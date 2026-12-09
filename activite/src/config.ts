/**
 * CONFIGURATION UNIQUE DU SITE
 * Une valeur vide ('' ou null) masque l'élément correspondant sur le site.
 */
export const site = {
  /** Marque, toujours en minuscules (logo texte, titres, métadonnées, mentions légales). */
  name: 'jvnr',

  /** Accroche affichée sous la marque et dans les titres. */
  tagline: 'Sites internet pour artisans',

  firstName: 'Julien',

  /** Nom complet affiché dans les mentions légales. */
  fullName: 'Julien Venerosy',

  city: 'Châtres',
  postalCode: '77610',
  department: 'Seine-et-Marne',
  area: 'Seine-et-Marne et Île-de-France',

  /** Adresse postale de l'éditeur affichée dans les mentions légales. */
  address: '9 rue des Vergers',

  /** Téléphone professionnel affiché sur le site. */
  phone: '06 98 16 41 67',

  /** E-mail professionnel affiché sur le site. */
  email: 'julien.venerosy@gmail.com',

  /** Nom de domaine utilisé pour les URL canoniques, le sitemap et Open Graph. */
  domain: 'https://jvnr.fr',

  /** À renseigner après l'immatriculation de la micro-entreprise. */
  siren: '',
  siret: '',

  /** Hébergeur affiché dans les mentions légales. */
  host: {
    name: 'OVH SAS (OVHcloud)',
    address: '2 rue Kellermann, 59100 Roubaix, France',
    phone: '+33 9 72 10 10 07',
  },

  /** Vraie photo de Julien : '/images/julien.jpg' déposée dans public/images/. Vide = composition graphique. */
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

  /** Mention fiscale affichée à côté du prix. */
  priceNote: 'Prix net, TVA non applicable (art. 293 B du CGI)',

  pages: '5 à 7 pages',

  /** Conditions de paiement. Vide = aucun engagement affiché sur le site. */
  paymentTerms: '50 % à la commande et 50 % à la mise en ligne (soit 745 € à la commande et 745 € à la mise en ligne pour l’offre principale). Règlement par virement bancaire ou PayPal.',

  /** Délai habituel de réalisation (indicatif, sans promesse de délai ferme). */
  typicalDelay: '2 à 3 semaines après réception des textes et photos',
};

export const hosting = {
  /** Forfait annuel sans maintenance : hébergement standard, domaine .fr et gestion des renouvellements. */
  renewalPerYear: 149,
};

export const maintenance = {
  /** Mettre false pour masquer complètement l'option. */
  enabled: true,

  /** Prix mensuel en euros ; null = « sur devis ». */
  pricePerMonth: 59 as number | null,

  /** Contenu de l'option. */
  includes: [
    'Mises à jour techniques et surveillance du site',
    'Petites modifications de contenu (photos, textes, horaires)',
    'Sauvegardes',
    'Gestion et coût des renouvellements de l’hébergement standard et du nom de domaine .fr',
  ],
};

/**
 * Formulaire de contact : '/api/contact' est servi par server.mjs (anti-bot + Telegram).
 * Vide = envoi simulé, rien n'est transmis.
 */
export const formEndpoint = '/api/contact';
