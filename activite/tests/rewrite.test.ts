import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prefix, rewriteHtml, rewriteCss } from '../scripts/rewrite-base.mjs';

const base = '/exemples/paysage/';

test('préfixe les URL racine, pas les autres', () => {
  assert.equal(prefix('/devis/', base), '/exemples/paysage/devis/');
  assert.equal(prefix('/', base), base);
  for (const u of ['/exemples/paysage/_astro/a.js', '//cdn.x/a.js', 'https://x.fr/', '#contenu', 'mailto:a@b.fr', 'tel:+33100000000'])
    assert.equal(prefix(u, base), u);
});

test('HTML : href/src/action, sauf balise data-keep-href', () => {
  const html = '<a href="/services/#a">x</a><img src="/images/a.jpg" alt=""><form action="/devis/"><a href="/" data-keep-href>retour</a>';
  assert.equal(rewriteHtml(html, base),
    '<a href="/exemples/paysage/services/#a">x</a><img src="/exemples/paysage/images/a.jpg" alt=""><form action="/exemples/paysage/devis/"><a href="/" data-keep-href>retour</a>');
});

test('CSS : url(/fonts/…) avec ou sans guillemets', () => {
  assert.equal(rewriteCss('a{src:url(/fonts/a.woff2)} b{src:url("/fonts/b.woff2")}', base),
    'a{src:url(/exemples/paysage/fonts/a.woff2)} b{src:url("/exemples/paysage/fonts/b.woff2")}');
});
