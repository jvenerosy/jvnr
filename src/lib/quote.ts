// Règles de validation du formulaire de devis (navigateur), testées dans tests/.
import { isEmail, isFrenchPhone } from './validate.ts';

export type Option = { value: string; label: string };
export type QuoteOptions = { workTypes: Option[]; delays: Option[]; budgets: Option[] };
export type Errors = Partial<Record<string, string>>;

const inList = (list: Option[], v: string) => list.some((o) => o.value === v);

/** Messages dépendant du métier (content/libelles.json) ; par défaut ceux d'une entreprise de travaux. */
export type QuoteMessages = Partial<Record<'city' | 'workType' | 'delay' | 'budget', string>>;

export function validateQuote(raw: Record<string, string>, opt: QuoteOptions, msg: QuoteMessages = {}): Errors {
  const d = (k: string) => String(raw[k] ?? '').trim();
  const e: Errors = {};
  const name = d('name'), phone = d('phone'), email = d('email'), city = d('city'), desc = d('description');
  if (name.length < 2) e.name = 'Indiquez votre nom (2 caractères minimum).';
  else if (name.length > 80) e.name = 'Votre nom est trop long (80 caractères maximum).';
  if (!phone) e.phone = 'Indiquez un numéro de téléphone pour que nous puissions vous rappeler.';
  else if (!isFrenchPhone(phone)) e.phone = 'Ce numéro ne semble pas valide. Exemple : 06 12 34 56 78.';
  if (!email) e.email = 'Indiquez votre adresse e-mail.';
  else if (!isEmail(email)) e.email = 'Cette adresse e-mail ne semble pas valide. Exemple : nom@exemple.fr.';
  if (city.length < 2) e.city = msg.city ?? 'Indiquez la commune où se situe le chantier.';
  else if (city.length > 80) e.city = 'Le nom de la commune est trop long.';
  if (!inList(opt.workTypes, d('workType'))) e.workType = msg.workType ?? 'Choisissez le type de travaux.';
  if (desc.length < 20) e.description = 'Décrivez votre projet en quelques mots (20 caractères minimum).';
  else if (desc.length > 2000) e.description = 'Votre description est trop longue (2 000 caractères maximum).';
  if (!inList(opt.delays, d('delay'))) e.delay = msg.delay ?? 'Choisissez un délai souhaité.';
  if (!inList(opt.budgets, d('budget'))) e.budget = msg.budget ?? 'Choisissez une tranche de budget, ou « Je ne sais pas encore ».';
  if (d('consent') !== 'on') e.consent = 'Merci d’accepter que vos informations soient utilisées pour vous recontacter.';
  return e;
}
