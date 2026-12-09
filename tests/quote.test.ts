import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateQuote } from '../src/lib/quote.ts';
import { isEmail, isFrenchPhone, isImageSrc, isPrice, phoneHref, checkContent } from '../src/lib/validate.ts';

const json = (f: string) => JSON.parse(readFileSync(new URL(`../content/${f}`, import.meta.url), 'utf8'));
const devis = json('devis.json');
const opt = { workTypes: [{ value: 'cuisine', label: 'Cuisine' }], delays: devis.delays, budgets: devis.budgets };

const valid = {
  name: 'Marie Dupont', phone: '06 12 34 56 78', email: 'marie@exemple.fr', city: 'Melun', workType: 'cuisine',
  description: 'Refaire la cuisine et ouvrir sur le séjour.', delay: '1-3-mois', budget: 'ne-sait-pas', consent: 'on',
};

test('formulaire complet valide', () => assert.deepEqual(validateQuote(valid, opt), {}));

test('tous les champs vides renvoient une erreur', () => {
  const empty = Object.fromEntries(Object.keys(valid).map((k) => [k, '']));
  assert.deepEqual(Object.keys(validateQuote(empty, opt)).sort(), Object.keys(valid).sort());
});

test('valeurs hors liste et e-mail invalide refusés', () => {
  const e = validateQuote({ ...valid, email: 'marie@', workType: 'piscine', budget: '1M' }, opt);
  assert.deepEqual(Object.keys(e).sort(), ['budget', 'email', 'workType']);
});

test('espaces seuls = champ vide', () => assert.ok(validateQuote({ ...valid, name: '   ' }, opt).name));

test('téléphones français', () => {
  for (const ok of ['0612345678', '06.12.34.56.78', '+33 6 12 34 56 78', '0033612345678', '01 00 00 00 00']) assert.ok(isFrenchPhone(ok), ok);
  for (const ko of ['12345', '0012345678', '+33 0 12 34 56 78', '06 12 34 56 7', 'abc']) assert.ok(!isFrenchPhone(ko), ko);
  assert.equal(phoneHref('01 00 00 00 00'), 'tel:+33100000000');
});

test('prix et images', () => {
  for (const ok of [null, 0, 8000]) assert.ok(isPrice(ok), String(ok));
  for (const ko of [-1, 12.5, '8000', 1e9]) assert.ok(!isPrice(ko), String(ko));
  assert.ok(isImageSrc('/images/cuisine.jpg') && isImageSrc('https://images.unsplash.com/x?w=1'));
  for (const ko of ['javascript:alert(1)', 'data:image/png;base64,xx', 'http://x.fr/a.jpg', '/a b.jpg', 'https://x"onerror=1']) assert.ok(!isImageSrc(ko), ko);
});

test('le contenu livré est valide', () => {
  const c = { entreprise: json('entreprise.json'), services: json('services.json'), realisations: json('realisations.json') };
  assert.deepEqual(checkContent(c), []);
});

test('une saisie erronée dans le contenu est détectée', () => {
  const ent = { ...json('entreprise.json'), email: 'pas-un-mail', phone: '123' };
  const services = json('services.json');
  services[0] = { ...services[0], priceFrom: 'gratuit', image: { src: 'javascript:x', alt: '' } };
  const errs = checkContent({ entreprise: ent, services, realisations: json('realisations.json') });
  assert.equal(errs.length, 5, errs.join('\n'));
});

test('les regex du back office (.pages.yml) suivent les règles du build', () => {
  const yml = readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8');
  const rx = (marker: string) => new RegExp(yml.split(`# ${marker}`)[1].match(/regex: '([^']+)'/)![1]);
  const phone = rx('regex-telephone');
  for (const v of ['0612345678', '06.12.34.56.78', '+33 6 12 34 56 78', '0033612345678', '01 00 00 00 00', '12345', '0012345678', '+33 0 12 34 56 78', '06 12 34 56 7', 'abc'])
    assert.equal(phone.test(v), isFrenchPhone(v), v);
  const email = rx('regex-email');
  for (const v of ['a@b.fr', 'marie@', 'a b@c.fr', 'x@y.z']) assert.equal(email.test(v), isEmail(v), v);
});

test('avant/après facultatif mais complet', () => {
  const base = { entreprise: json('entreprise.json'), services: json('services.json'), realisations: json('realisations.json') };
  const ok = { src: '/images/a.jpg', alt: 'Salle de bain avant travaux' };
  assert.deepEqual(checkContent({ ...base, entreprise: { ...base.entreprise, beforeAfter: undefined } }), []);
  assert.equal(checkContent({ ...base, entreprise: { ...base.entreprise, beforeAfter: { before: ok, after: { src: '', alt: '' } } } }).length, 2);
  assert.deepEqual(checkContent({ ...base, entreprise: { ...base.entreprise, beforeAfter: { before: ok, after: ok } } }), []);
});

test('messages du formulaire adaptés au métier (content/libelles.json)', () => {
  const e = validateQuote({ ...valid, city: '', workType: '' }, opt, { city: 'Indiquez la commune du terrain.', workType: 'Choisissez le type de projet.' });
  assert.equal(e.city, 'Indiquez la commune du terrain.');
  assert.equal(e.workType, 'Choisissez le type de projet.');
  assert.equal(validateQuote({ ...valid, delay: '' }, opt).delay, 'Choisissez un délai souhaité.');
});
