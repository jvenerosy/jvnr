import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContact, isFrenchPhone, phoneE164, phoneHref, isEmail } from '../src/lib/contact.ts';
import { formOptions } from '../src/data/contenu.ts';
import { examples } from '../src/data/contenu.ts';

const valid = {
  name: 'Paul Martin', company: 'Martin Menuiserie', phone: '06 12 34 56 78', email: 'paul@exemple.fr', city: 'Melun',
  trade: 'Menuisier', situation: 'a-refaire', description: 'Mon site date de 2012 et ne s’affiche pas bien sur téléphone.',
  delay: '1-3-mois', budget: 'ne-sait-pas', consent: 'on',
};

test('formulaire complet valide', () => assert.deepEqual(validateContact(valid, formOptions), {}));

test('formulaire minimal valide avec téléphone seul ou e-mail seul (champs facultatifs vides)', () => {
  const minimalBase = {
    name: 'Paul Martin',
    company: '',
    phone: '',
    email: '',
    city: 'Melun',
    trade: 'Menuisier',
    situation: '',
    description: 'Mon site date de 2012 et ne s’affiche pas bien sur téléphone.',
    delay: '',
    budget: '',
    consent: 'on',
  };
  assert.deepEqual(validateContact({ ...minimalBase, phone: '06 12 34 56 78' }, formOptions), {});
  assert.deepEqual(validateContact({ ...minimalBase, email: 'paul@exemple.fr' }, formOptions), {});
});

test('tous les champs vides renvoient une erreur uniquement sur les champs obligatoires', () => {
  const empty = Object.fromEntries(Object.keys(valid).map((k) => [k, '']));
  assert.deepEqual(
    Object.keys(validateContact(empty, formOptions)).sort(),
    ['city', 'consent', 'description', 'email', 'name', 'phone', 'trade'],
  );
});

test('espaces seuls = vide ; valeurs facultatives invalides et formats invalides refusés', () => {
  const e = validateContact({ ...valid, name: '   ', situation: 'x', delay: 'demain', budget: '10000', email: 'paul@' }, formOptions);
  assert.deepEqual(Object.keys(e).sort(), ['budget', 'delay', 'email', 'name', 'situation']);

  const badPhoneOnly = validateContact({ ...valid, phone: '123', email: '' }, formOptions);
  assert.deepEqual(Object.keys(badPhoneOnly), ['phone']);

  const badEmailOnly = validateContact({ ...valid, phone: '', email: 'pas-un-mail' }, formOptions);
  assert.deepEqual(Object.keys(badEmailOnly), ['email']);
});

test('longueurs maximales', () => {
  const e = validateContact({ ...valid, description: 'a'.repeat(2001), company: 'b'.repeat(121) }, formOptions);
  assert.deepEqual(Object.keys(e).sort(), ['company', 'description']);
});

test('téléphones et e-mails', () => {
  for (const ok of ['0612345678', '06.12.34.56.78', '+33 6 12 34 56 78', '0033612345678']) assert.ok(isFrenchPhone(ok), ok);
  for (const ko of ['12345', '+33 0 12 34 56 78', '06 12 34 56 7', 'abc']) assert.ok(!isFrenchPhone(ko), ko);
  assert.equal(phoneE164('06 98 16 41 67'), '+33698164167');
  assert.equal(phoneHref('01 99 00 00 00'), 'tel:+33199000000');
  assert.ok(isEmail('a@b.fr') && !isEmail('a@b') && !isEmail('a b@c.fr'));
});

test('quatre sites témoins, chacun avec URL et captures', () => {
  assert.equal(examples.length, 4);
  for (const x of examples) assert.ok(x.url === `/exemples/${x.id}/` && x.desktop && x.mobile, x.id);
});
