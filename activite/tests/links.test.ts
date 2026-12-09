// Après `npm run build` : aucun lien interne cassé dans dist/ (site jvnr + 4 sites témoins).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { demos } from '../src/demos.ts';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const exists = (p: string) => {
  const f = join(dist, decodeURIComponent(p));
  return existsSync(f) && (statSync(f).isFile() || existsSync(join(f, 'index.html')));
};

test('build complet présent (site + 4 démos)', () => {
  assert.ok(existsSync(join(dist, 'index.html')), 'lancer npm run build');
  for (const slug of Object.keys(demos)) assert.ok(exists(`/exemples/${slug}/`), slug);
});

test('aucun lien interne cassé', () => {
  const broken: string[] = [];
  const files = readdirSync(dist, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && /\.(html|css)$/.test(e.name));
  for (const e of files) {
    const f = join(e.parentPath, e.name);
    const s = readFileSync(f, 'utf8');
    const srcsetUrls = [...s.matchAll(/\bsrcset="([^"]*)"/g)]
      .flatMap((m) => m[1].split(',').map((part) => part.trim().split(/\s+/)[0]))
      .filter((u) => u.startsWith('/'));
    const urls = [
      ...[...s.matchAll(/\b(?:href|src|action)="(\/[^"]*)"/g), ...s.matchAll(/url\(["']?(\/[^)"']*)/g)].map((m) => m[1]),
      ...srcsetUrls,
    ];
    for (const u of urls) {
      if (u.startsWith('//')) continue;
      const path = u.split(/[?#]/)[0];
      if (!exists(path)) broken.push(`${f.slice(dist.length)} → ${u}`);
    }
  }
  assert.deepEqual(broken, []);
});
