// Charge les fichiers de /content (seul endroit à modifier pour changer les textes,
// coordonnées, réalisations, prix…) et les vérifie au build : une erreur de saisie
// (e-mail, téléphone, prix, image) bloque la publication avec un message clair.
// Tout le contenu est affiché via des expressions Astro, donc échappé (pas d'injection HTML).
import entreprise from '../../content/entreprise.json';
import services from '../../content/services.json';
import realisations from '../../content/realisations.json';
import zones from '../../content/zones.json';
import methode from '../../content/methode.json';
import devis from '../../content/devis.json';
import { checkContent, phoneHref } from './validate.ts';

export type Img = { src: string; alt: string };
export type Service = (typeof services)[number];
export type Project = (typeof realisations)[number];

const errors = checkContent({ entreprise, services, realisations });
if (errors.length) throw new Error(`Contenu invalide :\n- ${errors.join('\n- ')}`);

export const company = { ...entreprise, phoneHref: phoneHref(entreprise.phone) };
export { services, realisations as projects, zones };
export const { steps, commitments } = methode;
export const quoteOptions = {
  workTypes: [...services.map((s) => ({ value: s.id, label: s.title })), { value: 'autre', label: 'Autre / je ne sais pas' }],
  delays: devis.delays,
  budgets: devis.budgets,
};

export const nav = [
  { href: '/services/', label: 'Services' },
  { href: '/realisations/', label: 'Réalisations' },
  { href: '/entreprise/', label: 'L’entreprise' },
  { href: '/zone-intervention/', label: 'Zone d’intervention' },
];

export const euros = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n)} €`;
