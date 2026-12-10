// Après `npm run build` : contrôle SEO, GEO (llms.txt) et microdonnées Schema.org JSON-LD sur dist/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, offer, hosting, maintenance } from '../src/config.ts';
import { faq } from '../src/data/contenu.ts';
import { demos } from '../src/demos.ts';
import { phoneE164 } from '../src/lib/contact.ts';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (rel: string) => readFileSync(join(dist, rel), 'utf8');

const INDEXABLE_PAGES = [
  { file: 'index.html', url: `${site.domain}/` },
  { file: 'exemples/index.html', url: `${site.domain}/exemples/` },
  { file: 'offre/index.html', url: `${site.domain}/offre/` },
  { file: 'methode/index.html', url: `${site.domain}/methode/` },
  { file: 'a-propos/index.html', url: `${site.domain}/a-propos/` },
  { file: 'contact/index.html', url: `${site.domain}/contact/` },
  { file: 'mentions-legales/index.html', url: `${site.domain}/mentions-legales/` },
  { file: 'confidentialite/index.html', url: `${site.domain}/confidentialite/` },
];

function extractJsonLd(html: string): Array<Record<string, unknown>> {
  const matches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(matches.length >= 1, 'script JSON-LD manquant');
  const entities: Array<Record<string, unknown>> = [];
  for (const m of matches) {
    const parsed = JSON.parse(m[1]) as Record<string, unknown>;
    if (Array.isArray(parsed['@graph'])) {
      for (const item of parsed['@graph']) entities.push(item as Record<string, unknown>);
    } else {
      entities.push(parsed);
    }
  }
  return entities;
}

test('SEO de base + Open Graph + Twitter + h1 unique + JSON-LD valide sur chaque page indexable', () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const page of INDEXABLE_PAGES) {
    const html = read(page.file);
    assert.match(html, /<html lang="fr">/, page.file);

    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title && title.length >= 15, `title manquant/court : ${page.file}`);
    assert.ok(!titles.has(title), `title dupliqué : ${title}`);
    titles.add(title);

    const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(desc && desc.length >= 50 && desc.length <= 165, `description mal calibrée (${desc?.length}) : ${page.file}`);
    assert.ok(!descriptions.has(desc), `description dupliquée : ${desc}`);
    descriptions.add(desc);

    assert.match(html, new RegExp(`<link rel="canonical" href="${page.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`), page.file);
    assert.match(html, /property="og:title"/, page.file);
    assert.match(html, /property="og:description"/, page.file);
    assert.match(html, /property="og:image"/, page.file);
    assert.match(html, /name="twitter:card" content="summary_large_image"/, page.file);

    const h1Count = [...html.matchAll(/<h1[\s>]/g)].length;
    assert.equal(h1Count, 1, `h1 unique attendu (${h1Count}) : ${page.file}`);

    const entities = extractJsonLd(html);
    assert.ok(entities.some((e) => e['@type'] === 'WebSite'), `WebSite manquant : ${page.file}`);
    const biz = entities.find((e) => e['@type'] === 'ProfessionalService') as Record<string, unknown> | undefined;
    assert.ok(biz, `ProfessionalService manquant : ${page.file}`);
    assert.equal(biz.url, `${site.domain}/`);
    assert.equal(biz.telephone, phoneE164(site.phone));
    assert.equal(biz.email, site.email);
    assert.equal((biz.founder as Record<string, unknown>)?.name, site.fullName);
    const addr = biz.address as Record<string, unknown> | undefined;
    assert.equal(addr?.['@type'], 'PostalAddress');
    assert.equal(addr?.streetAddress, site.address);
    assert.equal(addr?.postalCode, site.postalCode);
    assert.equal(addr?.addressLocality, site.city);
    assert.equal(addr?.addressRegion, 'Île-de-France');
    assert.equal(addr?.addressCountry, 'FR');
    assert.deepEqual(biz.areaServed, { '@type': 'Country', name: 'France' });
    const makesOffer = biz.makesOffer as Record<string, unknown> | undefined;
    assert.equal(makesOffer?.price, offer.price);
    assert.equal(makesOffer?.priceCurrency, 'EUR');
    assert.ok(Array.isArray(biz.knowsAbout) && biz.knowsAbout.length >= 3);
    assert.ok(typeof biz.priceRange === 'string' && biz.priceRange.length > 0);

    assert.doesNotMatch(title, /\(77\)|Seine-et-Marne|Île-de-France|ÎDF/i, `title ne doit pas limiter au 77/ÎDF : ${page.file}`);
    assert.doesNotMatch(desc, /\(77\)|en priorité|Île-de-France|ÎDF/i, `description ne doit pas limiter au 77/ÎDF : ${page.file}`);
    assert.doesNotMatch(html, /en priorité en Seine-et-Marne|en Seine-et-Marne et en Île-de-France/i, `limitation géographique indue : ${page.file}`);
    if (page.file === 'index.html') {
      assert.match(title, /partout en France/i, 'title accueil doit mentionner partout en France');
    }

    if (page.file !== 'index.html') {
      const bc = entities.find((e) => e['@type'] === 'BreadcrumbList') as Record<string, unknown> | undefined;
      assert.ok(bc && Array.isArray(bc.itemListElement) && bc.itemListElement.length === 2, `BreadcrumbList manquant : ${page.file}`);
    }
  }
});

test('FAQPage sur accueil alignée sur contenu.ts et Service + Offer sur /offre/', () => {
  const homeEntities = extractJsonLd(read('index.html'));
  const faqEntity = homeEntities.find((e) => e['@type'] === 'FAQPage') as { mainEntity?: Array<{ name: string }> } | undefined;
  assert.ok(faqEntity && Array.isArray(faqEntity.mainEntity));
  assert.equal(faqEntity.mainEntity.length, faq.length);
  assert.equal(faqEntity.mainEntity[0].name, faq[0].q);

  const offreEntities = extractJsonLd(read('offre/index.html'));
  const service = offreEntities.find((e) => e['@type'] === 'Service') as {
    areaServed?: Record<string, unknown>;
    offers?: { price?: number; priceCurrency?: string };
    hasOfferCatalog?: { itemListElement?: Array<{ price?: number; priceCurrency?: string }> };
  } | undefined;
  assert.ok(service && service.offers);
  assert.deepEqual(service.areaServed, { '@type': 'Country', name: 'France' });
  assert.equal(service.offers.price, offer.price);
  assert.equal(service.offers.priceCurrency, 'EUR');
  const catalogPrices = (service.hasOfferCatalog?.itemListElement ?? []).map((o) => o.price).filter((p) => p !== undefined);
  assert.ok(catalogPrices.includes(maintenance.pricePerMonth ?? 59), 'maintenance 59 € dans hasOfferCatalog');
  assert.ok(catalogPrices.includes(hosting.renewalPerYear), 'renouvellement 149 € dans hasOfferCatalog');
});

test('404.html est en noindex sans canonical', () => {
  const html = read('404.html');
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(html, /<link rel="canonical"/);
});

test('robots.txt, sitemap.xml et noindex des démos cohérents', () => {
  const robots = read('robots.txt');
  assert.match(robots, /Sitemap: https:\/\/jvnr\.fr\/sitemap\.xml/);
  assert.doesNotMatch(robots, /Disallow:\s*\/exemples/i);

  const sitemap = read('sitemap.xml');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs.sort(), INDEXABLE_PAGES.map((p) => p.url).sort());
  assert.ok(locs.includes(`${site.domain}/exemples/`), '/exemples/ doit figurer dans sitemap.xml');
  assert.doesNotMatch(read('exemples/index.html'), /noindex/i, '/exemples/ doit rester indexable');
  for (const slug of Object.keys(demos)) {
    assert.ok(!sitemap.includes(`/exemples/${slug}/`), `démo ${slug} ne doit pas figurer dans sitemap.xml`);
    const demoDir = join(dist, 'exemples', slug);
    const demoHtmlFiles = readdirSync(demoDir, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.html'))
      .map((e) => join(e.parentPath, e.name));
    assert.ok(demoHtmlFiles.length >= 7, `au moins 7 pages HTML attendues pour démo ${slug} (${demoHtmlFiles.length})`);
    for (const file of demoHtmlFiles) {
      const html = readFileSync(file, 'utf8');
      assert.match(html, /<meta name="robots" content="noindex, follow"\s*\/?>/, `noindex, follow manquant : ${file.slice(dist.length)}`);
    }
  }
  assert.ok(!sitemap.includes('404'));
});

test('GEO : llms.txt présent et faits clés en clair dans le HTML statique', () => {
  assert.ok(existsSync(join(dist, 'llms.txt')));
  const llms = read('llms.txt');
  for (const fact of ['jvnr', site.fullName, site.city, 'partout en France', '1 490 €', '745 €', '59 €/mois', '149 €/an', '2 à 3 semaines', site.phone, site.email, 'https://jvnr.fr/offre/']) {
    assert.ok(llms.includes(fact), `llms.txt doit mentionner ${fact}`);
  }
  assert.doesNotMatch(llms, /en priorité/i, 'llms.txt ne doit plus restreindre en priorité au 77/ÎDF');
  const home = read('index.html');
  for (const fact of ['1\u202f490', site.city, site.phone, site.email]) {
    assert.ok(home.includes(fact) || home.includes(fact.replace('\u202f', ' ')), `accueil doit afficher ${fact}`);
  }
});

test('Umami : balise exacte sur pages publiques + 4 démos, événements agrégés, zéro traceur tiers', () => {
  const umamiTag = '<script defer src="https://analytics.jvnr.fr/script.js" data-website-id="5f1a2ae4-4444-4bdc-979c-2ea0f4ecfdd4"></script>';
  const forbiddenTrackers = /google-analytics|googletagmanager|gtag\(|fbevents\.js|fbq\(/i;

  for (const page of INDEXABLE_PAGES) {
    const html = read(page.file);
    const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? '';
    assert.ok(head.includes(umamiTag), `balise Umami manquante dans <head> : ${page.file}`);
    assert.doesNotMatch(html, forbiddenTrackers, `traceur tiers interdit : ${page.file}`);

    const telLinks = [...html.matchAll(/<a\b[^>]*href="tel:[^"]*"[^>]*>/g)].map((m) => m[0]);
    assert.ok(telLinks.length >= 3, `liens tel: attendus sur ${page.file}`);
    for (const tag of telLinks) {
      assert.match(tag, /data-umami-event="clic-telephone"/, `clic-telephone manquant sur ${tag} (${page.file})`);
    }

    const contactLinks = [...html.matchAll(/<a\b[^>]*href="\/contact\/"[^>]*>/g)].map((m) => m[0]);
    assert.ok(contactLinks.length >= 4, `liens /contact/ attendus sur ${page.file}`);
    for (const tag of contactLinks) {
      assert.match(tag, /data-umami-event="clic-contact"/, `clic-contact manquant sur ${tag} (${page.file})`);
    }
  }

  assert.ok(!read('404.html').includes('analytics.jvnr.fr'), '404.html ne doit pas charger Umami');

  for (const slug of Object.keys(demos)) {
    const demoDir = join(dist, 'exemples', slug);
    const demoHtmlFiles = readdirSync(demoDir, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.html'))
      .map((e) => join(e.parentPath, e.name));
    for (const file of demoHtmlFiles) {
      const html = readFileSync(file, 'utf8');
      const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? '';
      assert.ok(head.includes(umamiTag), `balise Umami manquante dans démo : ${file.slice(dist.length)}`);
      assert.doesNotMatch(html, forbiddenTrackers, `traceur tiers interdit dans démo : ${file.slice(dist.length)}`);
      assert.doesNotMatch(html, /data-umami-event="clic-telephone"/, `ne pas suivre les faux téléphones de démo : ${file.slice(dist.length)}`);
    }
  }

  const privacy = read('confidentialite/index.html');
  for (const mention of ['Umami Analytics', 'analytics.jvnr.fr', 'aucun cookie', 'OVH']) {
    assert.ok(privacy.includes(mention), `confidentialite doit mentionner « ${mention} »`);
  }
});
