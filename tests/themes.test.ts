// Chaque template (THEME) : son contenu passe la validation du build, et le site se construit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { themes } from '../src/lib/theme.ts';
import { checkContent } from '../src/lib/validate.ts';

const root = new URL('../', import.meta.url);
const dir = (t: string) => (t === 'carnet' ? 'content' : `demos/${t}`);
const json = (t: string, f: string) => JSON.parse(readFileSync(new URL(`${dir(t)}/${f}.json`, root), 'utf8'));
const labelsRef = json('carnet', 'libelles');

for (const [name, theme] of Object.entries(themes)) {
  test(`thème ${name} : contenu valide`, () => {
    const c = { entreprise: json(name, 'entreprise'), services: json(name, 'services'), realisations: json(name, 'realisations'), libelles: json(name, 'libelles') };
    assert.deepEqual(checkContent(c, { exactServices: theme.exactServices, labelsRef }), []);
    for (const f of ['zones', 'methode', 'devis']) assert.ok(json(name, f), `${dir(name)}/${f}.json`);
    const devis = json(name, 'devis');
    assert.ok(devis.delays.length && devis.budgets.length);
  });
}

test('un libellé manquant ou un nombre de services incorrect est détecté', () => {
  const t = 'terrassement';
  const lib = json(t, 'libelles');
  delete lib.devis.city;
  const c = { entreprise: json(t, 'entreprise'), services: json(t, 'services').slice(0, 3), realisations: json(t, 'realisations'), libelles: lib };
  assert.equal(checkContent(c, { exactServices: 4, labelsRef }).length, 2);
});

// Build réel de chaque thème (séquentiel : Astro partage son cache dans le projet).
test('chaque thème se construit', { timeout: 300_000 }, () => {
  for (const name of Object.keys(themes)) {
    const out = `node_modules/.cache/theme-test/${name}`;
    rmSync(new URL(out, root), { recursive: true, force: true });
    execFileSync('npx', ['astro', 'build', '--outDir', out], { cwd: root, env: { ...process.env, THEME: name }, stdio: 'pipe' });
    const html = readFileSync(new URL(`${out}/index.html`, root), 'utf8');
    assert.match(html, new RegExp(`data-theme="${name}"`), name);
    assert.ok(html.includes(json(name, 'entreprise').name.replace('&', '&amp;')), `${name} : nom de l’entreprise absent`);
    for (const f of themes[name as keyof typeof themes].fonts) assert.ok(html.includes(`/fonts/${f}`), `${name} : police ${f} non préchargée`);
  }
});

test('un thème inconnu bloque le build', () => {
  assert.throws(() => execFileSync('npx', ['astro', 'build', '--outDir', 'node_modules/.cache/theme-test/x'], { cwd: root, env: { ...process.env, THEME: 'inconnu' }, stdio: 'pipe' }));
});
