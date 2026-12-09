// Validation du formulaire « Discuter de mon projet » (navigateur), testée dans tests/contact.test.ts.

/** Numéro français : 0X XX XX XX XX, +33 X XX XX XX XX ou 0033… (espaces, points, tirets tolérés). */
export function isFrenchPhone(v: string): boolean {
  return /^(?:\+33|0033|0)[1-9]\d{8}$/.test(v.replace(/[\s.\-()]/g, ''));
}

/** Numéro au format international E.164 (+33612345678) à partir d'un numéro français. */
export function phoneE164(v: string): string {
  return `+33${v.replace(/[\s.\-()]/g, '').replace(/^(?:\+33|0033|0)/, '')}`;
}

/** Lien tel: international à partir d'un numéro français. */
export function phoneHref(v: string): string {
  return `tel:${phoneE164(v)}`;
}

export function isEmail(v: string): boolean {
  // Forme seulement : le service d'envoi réel devra revalider côté serveur.
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

export type Option = { value: string; label: string };
export type ContactOptions = { situations: Option[]; delays: Option[]; budgets: Option[] };
export type Errors = Partial<Record<string, string>>;

const inList = (list: Option[], v: string) => list.some((o) => o.value === v);

export function validateContact(raw: Record<string, string>, opt: ContactOptions): Errors {
  const d = (k: string) => String(raw[k] ?? '').trim();
  const e: Errors = {};
  const len = (k: string, min: number, max: number, short: string, long: string) => {
    const n = d(k).length;
    if (n < min) e[k] = short;
    else if (n > max) e[k] = long;
  };
  len('name', 2, 80, 'Indiquez votre nom (2 caractères minimum).', 'Votre nom est trop long (80 caractères maximum).');
  const company = d('company');
  if (company.length > 120) e.company = 'Le nom de l’entreprise est trop long (120 caractères maximum).';
  const phone = d('phone'), email = d('email');
  if (!phone && !email) {
    e.phone = 'Indiquez un numéro de téléphone ou une adresse e-mail.';
    e.email = 'Indiquez une adresse e-mail ou un numéro de téléphone.';
  } else {
    if (phone && (phone.length > 25 || !isFrenchPhone(phone))) {
      e.phone = 'Ce numéro ne semble pas valide. Exemple : 06 12 34 56 78.';
    }
    if (email && !isEmail(email)) {
      e.email = 'Cette adresse e-mail ne semble pas valide. Exemple : nom@entreprise.fr.';
    }
  }
  len('city', 2, 80, 'Indiquez la commune de votre entreprise.', 'Le nom de la commune est trop long.');
  len('trade', 2, 80, 'Indiquez votre métier, par exemple « plombier » ou « paysagiste ».', 'Le métier est trop long (80 caractères maximum).');
  const situation = d('situation');
  if (situation && !inList(opt.situations, situation)) e.situation = 'Situation non reconnue.';
  len('description', 20, 2000, 'Décrivez votre projet en quelques mots (20 caractères minimum).', 'Votre description est trop longue (2 000 caractères maximum).');
  const delay = d('delay');
  if (delay && !inList(opt.delays, delay)) e.delay = 'Délai non reconnu.';
  const budget = d('budget');
  if (budget && !inList(opt.budgets, budget)) e.budget = 'Budget non reconnu.';
  if (d('consent') !== 'on') e.consent = 'Merci d’accepter que ces informations servent à vous recontacter.';
  return e;
}
