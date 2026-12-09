// Charge les fichiers de contenu (seul endroit à modifier pour changer les textes,
// coordonnées, réalisations, prix…) et les vérifie au build : une erreur de saisie
// (e-mail, téléphone, prix, image) bloque la publication avec un message clair.
// « @content » = content/ pour le thème par défaut, demos/<thème>/ sinon (astro.config.mjs).
// Tout le contenu est affiché via des expressions Astro, donc échappé (pas d'injection HTML).
import entreprise from '@content/entreprise.json';
import services from '@content/services.json';
import realisations from '@content/realisations.json';
import zones from '@content/zones.json';
import methode from '@content/methode.json';
import devis from '@content/devis.json';
import libelles from '@content/libelles.json';
import { checkContent, phoneHref } from './validate.ts';
import { themes, type ThemeName } from './theme.ts';
import labelsRef from '../../content/libelles.json';

export type Img = { src: string; alt: string };
export type Service = (typeof services)[number];
export type Project = (typeof realisations)[number];

export const themeName = (import.meta.env.THEME ?? 'carnet') as ThemeName;
export const theme = themes[themeName];
if (!theme) throw new Error(`THEME inconnu « ${themeName} » (valeurs : ${Object.keys(themes).join(', ')}).`);

const errors = checkContent({ entreprise, services, realisations, libelles }, { exactServices: theme.exactServices, labelsRef });
if (errors.length) throw new Error(`Contenu invalide :\n- ${errors.join('\n- ')}`);

export const company = { ...entreprise, phoneHref: phoneHref(entreprise.phone) };
export { services, realisations as projects, zones };
export const { steps, commitments } = methode;
export const labels = libelles;
/** Remplace {name}, {area} et {tagline} dans un libellé. */
export const fill = (s: string) => s.replaceAll('{name}', company.name).replaceAll('{area}', company.area).replaceAll('{tagline}', company.tagline.toLowerCase());
export const quoteOptions = {
  workTypes: [...services.map((s) => ({ value: s.id, label: s.title })), { value: 'autre', label: libelles.devis.workTypeOther }],
  delays: devis.delays,
  budgets: devis.budgets,
};

export const nav = [
  { href: '/services/', label: libelles.nav.services },
  { href: '/realisations/', label: libelles.nav.realisations },
  { href: '/entreprise/', label: libelles.nav.entreprise },
  { href: '/zone-intervention/', label: libelles.nav.zone },
];

export const euros = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n)} €`;
