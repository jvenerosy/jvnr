// Vérifications partagées : formulaire de devis (navigateur) et fichiers de contenu (build).

/** Numéro français : 0X XX XX XX XX, +33 X XX XX XX XX ou 0033… (espaces, points, tirets tolérés). */
export function isFrenchPhone(v: string): boolean {
  return /^(?:\+33|0033|0)[1-9]\d{8}$/.test(v.replace(/[\s.\-()]/g, ''));
}

/** Lien tel: au format international à partir d'un numéro français valide. */
export function phoneHref(v: string): string {
  const d = v.replace(/[\s.\-()]/g, '').replace(/^(?:\+33|0033|0)/, '');
  return `tel:+33${d}`;
}

export function isEmail(v: string): boolean {
  // shortcut: vérification de forme simple, pas de validation DNS ; le service d'envoi réel devra revalider côté serveur.
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

/** Prix en euros : entier positif raisonnable, ou null (= ne pas afficher). */
export function isPrice(v: unknown): boolean {
  return v === null || (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 10_000_000);
}

/** Image : https:// ou chemin local /images/… (refuse javascript:, data:, http:). */
export function isImageSrc(v: string): boolean {
  return /^https:\/\/[^\s"'<>]+$/.test(v) || /^\/[\w\-./%]+$/.test(v);
}

type Img = { src: string; alt: string };
type ContentToCheck = {
  entreprise: { name: string; phone: string; email: string; logo?: string; heroImage: Img; aboutImage: Img; beforeAfter?: { before?: Img; after?: Img } };
  services: { id: string; title: string; priceFrom: unknown; image: Img }[];
  realisations: { title: string; city: string; image: Img }[];
  libelles?: unknown;
};

type Labels = { [k: string]: string | Labels };
/** Libellés : chaque clé du fichier de référence (content/libelles.json) doit exister et être remplie. */
export function checkLabels(ref: Labels, l: unknown, path = ''): string[] {
  const errs: string[] = [];
  for (const [k, v] of Object.entries(ref)) {
    const got = (l as Labels | undefined)?.[k];
    if (typeof v === 'string') { if (typeof got !== 'string' || !got.trim()) errs.push(`libelles.json : « ${path}${k} » manquant ou vide.`); }
    else errs.push(...checkLabels(v, got, `${path}${k}.`));
  }
  return errs;
}

/** L'avant/après ne s'affiche que si les deux photos (de la même pièce) sont renseignées. */
export function hasBeforeAfter(b?: { before?: Img; after?: Img }): boolean {
  return Boolean(b?.before?.src?.trim() && b?.after?.src?.trim());
}

/** Vérifie les fichiers de /content ; renvoie la liste des erreurs lisibles (vide = OK). */
export function checkContent(c: ContentToCheck, opts: { exactServices?: number; labelsRef?: Labels } = {}): string[] {
  const errs: string[] = [];
  const e = c.entreprise;
  const img = (where: string, i: Img | undefined) => {
    if (!i || !isImageSrc(i.src)) errs.push(`${where} : image invalide (https://… ou /images/…).`);
    if (!i?.alt?.trim()) errs.push(`${where} : texte alternatif (alt) manquant.`);
  };
  if (!e.name?.trim()) errs.push('entreprise.json : nom manquant.');
  if (!isFrenchPhone(e.phone)) errs.push(`entreprise.json : téléphone invalide « ${e.phone} ».`);
  if (!isEmail(e.email)) errs.push(`entreprise.json : e-mail invalide « ${e.email} ».`);
  if (e.logo && !isImageSrc(e.logo)) errs.push('entreprise.json : logo invalide (https://… ou /images/…).');
  img('entreprise.json heroImage', e.heroImage);
  img('entreprise.json aboutImage', e.aboutImage);
  // Avant/après facultatif (masqué si vide) ; s'il est rempli, les deux photos sont exigées.
  if (hasBeforeAfter(e.beforeAfter) || e.beforeAfter?.before?.src || e.beforeAfter?.after?.src) {
    img('entreprise.json beforeAfter.before', e.beforeAfter?.before);
    img('entreprise.json beforeAfter.after', e.beforeAfter?.after);
  }
  const ids = new Set<string>();
  c.services.forEach((s, i) => {
    const w = `services.json n°${i + 1} (${s.title})`;
    if (!/^[a-z0-9-]+$/.test(s.id ?? '') || ids.has(s.id)) errs.push(`${w} : id invalide ou en double (minuscules, chiffres, tirets).`);
    ids.add(s.id);
    if (!isPrice(s.priceFrom ?? null)) errs.push(`${w} : prix invalide (nombre entier en euros, ou null).`);
    img(w, s.image);
  });
  if (opts.exactServices && c.services.length !== opts.exactServices)
    errs.push(`services.json : ce modèle de page attend exactement ${opts.exactServices} services (${c.services.length} trouvés).`);
  if (opts.labelsRef) errs.push(...checkLabels(opts.labelsRef, c.libelles));
  c.realisations.forEach((p, i) => {
    const w = `realisations.json n°${i + 1} (${p.title})`;
    if (!p.title?.trim() || !p.city?.trim()) errs.push(`${w} : titre ou commune manquant.`);
    img(w, p.image);
  });
  return errs;
}

