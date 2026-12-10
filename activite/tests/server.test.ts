import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { request as httpRequest } from 'node:http';
import { createApp, escapeHtml, formatTelegramMessage } from '../server.mjs';

const VALID_PAYLOAD = {
  name: 'Paul Martin',
  company: 'Martin Menuiserie',
  phone: '06 12 34 56 78',
  email: 'paul@exemple.fr',
  city: 'Melun',
  trade: 'Menuisier',
  situation: 'a-refaire',
  description: 'Mon site date de 2012 et ne s’affiche pas bien sur téléphone.',
  delay: '1-3-mois',
  budget: 'offre',
  consent: 'on',
  website: '',
};

let fixtureRoot: string;
let distDir: string;

before(() => {
  fixtureRoot = mkdtempSync(join(tmpdir(), 'jvnr-server-test-'));
  distDir = join(fixtureRoot, 'dist');
  mkdirSync(join(distDir, '_astro'), { recursive: true });
  mkdirSync(join(distDir, 'contact'), { recursive: true });
  mkdirSync(join(distDir, 'exemples', 'paysage', '_astro'), { recursive: true });
  mkdirSync(join(distDir, 'exemples', 'renovation'), { recursive: true });
  writeFileSync(join(fixtureRoot, 'secret.txt'), 'TOP_SECRET_OUTSIDE_DIST');
  writeFileSync(join(distDir, 'index.html'), `<!doctype html><html><body>${'Bonjour jvnr '.repeat(120)}</body></html>`);
  writeFileSync(join(distDir, 'contact', 'index.html'), '<!doctype html><html><body>Page contact</body></html>');
  writeFileSync(join(distDir, '404.html'), '<!doctype html><html><body>Page introuvable</body></html>');
  writeFileSync(join(distDir, '_astro', 'app.abc123.js'), 'console.log("ok");');
  writeFileSync(join(distDir, 'exemples', 'paysage', 'index.html'), '<!doctype html><html><body>Démo paysage</body></html>');
  writeFileSync(join(distDir, 'exemples', 'renovation', 'index.html'), '<!doctype html><html><body>Démo rénovation</body></html>');
  writeFileSync(join(distDir, 'exemples', 'paysage', '_astro', 'demo.xyz.css'), 'body{color:#000}');
});

after(() => {
  rmSync(fixtureRoot, { recursive: true, force: true });
});

type TestServerOptions = {
  env?: Record<string, string | undefined>;
  fetch?: typeof globalThis.fetch;
};

async function startTestServer(opts: TestServerOptions = {}) {
  let clock = 1_700_000_000_000;
  const tgCalls: Array<{ url: string; init: RequestInit }> = [];
  const defaultFetch: typeof globalThis.fetch = async (url, init) => {
    tgCalls.push({ url: String(url), init: init ?? {} });
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const server = createApp({
    distDir,
    now: () => clock,
    env: {
      NODE_ENV: 'production',
      TELEGRAM_BOT_TOKEN: '123456:TEST_BOT_TOKEN_SECRET',
      TELEGRAM_CHAT_ID: '987654321',
      FORM_TOKEN_SECRET: 'test-hmac-secret',
      ...opts.env,
    },
    fetch: opts.fetch ?? defaultFetch,
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    baseUrl,
    port: addr.port,
    tgCalls,
    advance: (ms: number) => { clock += ms; },
    close: () => new Promise<void>((r) => server.close(() => r())),
  };
}

function rawGet(port: number, path: string, headers: Record<string, string> = {}) {
  return new Promise<{ status: number; headers: Record<string, string | string[] | undefined>; body: Buffer }>((resolve, reject) => {
    const req = httpRequest({ host: '127.0.0.1', port, path, method: 'GET', headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    req.end();
  });
}

describe('server.mjs — API contact + anti-bot + Telegram', () => {
  test('délivre un jeton signé (no-store) et transmet une soumission valide à Telegram', async () => {
    const srv = await startTestServer();
    try {
      const tokRes = await fetch(`${srv.baseUrl}/api/contact-token`);
      assert.equal(tokRes.status, 200);
      assert.equal(tokRes.headers.get('cache-control'), 'no-store');
      const { token } = (await tokRes.json()) as { token: string };
      assert.equal(token.split('.').length, 3);

      srv.advance(4_000);
      const res = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: 'https://jvnr.fr',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...VALID_PAYLOAD, token }),
      });
      assert.equal(res.status, 200);
      assert.deepEqual(await res.json(), { ok: true });
      assert.equal(srv.tgCalls.length, 1);
      assert.equal(srv.tgCalls[0].url, 'https://api.telegram.org/bot123456:TEST_BOT_TOKEN_SECRET/sendMessage');
      const tgBody = JSON.parse(String(srv.tgCalls[0].init.body));
      assert.equal(tgBody.chat_id, '987654321');
      assert.equal(tgBody.parse_mode, 'HTML');
      assert.deepEqual(tgBody.link_preview_options, { is_disabled: true });
      assert.equal('disable_web_page_preview' in tgBody, false);
      assert.match(tgBody.text, /^📩 <b>Nouvelle demande — jvnr\.fr<\/b>/);
      assert.match(tgBody.text, /👤 <b>Contact<\/b>/);
      assert.match(tgBody.text, /• <b>Nom :<\/b> Paul Martin/);
      assert.match(tgBody.text, /• <b>Entreprise :<\/b> Martin Menuiserie/);
      assert.match(tgBody.text, /📋 <b>Projet<\/b>/);
      assert.match(tgBody.text, /• <b>Situation :<\/b> Mon site est à refaire/);
      assert.match(tgBody.text, /• <b>Délai :<\/b> Dans 1 à 3 mois/);
      assert.match(tgBody.text, /• <b>Budget :<\/b> L’offre à/);
      assert.match(tgBody.text, /💬 <b>Message<\/b>\n<blockquote>Mon site date de 2012/);
      assert.ok(tgBody.text.endsWith('</blockquote>'));
    } finally {
      await srv.close();
    }
  });

  test('échappe strictement &, <, > dans les champs utilisateur et respecte la limite Telegram (4096)', async () => {
    assert.equal(escapeHtml('A & B <script>alert("x")</script>'), 'A &amp; B &lt;script&gt;alert("x")&lt;/script&gt;');

    const srv = await startTestServer();
    try {
      const { token } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
      srv.advance(4_000);
      const res = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...VALID_PAYLOAD,
          name: 'Jean <Dupont> & Fils',
          company: 'A&B <Rénovation>',
          description: 'Besoin d’un site <pro> & rapide : <b>injection</b> interdit > tout.',
          token,
        }),
      });
      assert.equal(res.status, 200);
      assert.equal(srv.tgCalls.length, 1);
      const tgBody = JSON.parse(String(srv.tgCalls[0].init.body));
      assert.equal(tgBody.parse_mode, 'HTML');
      assert.deepEqual(tgBody.link_preview_options, { is_disabled: true });
      assert.match(tgBody.text, /• <b>Nom :<\/b> Jean &lt;Dupont&gt; &amp; Fils/);
      assert.match(tgBody.text, /• <b>Entreprise :<\/b> A&amp;B &lt;Rénovation&gt;/);
      assert.match(
        tgBody.text,
        /<blockquote>Besoin d’un site &lt;pro&gt; &amp; rapide : &lt;b&gt;injection&lt;\/b&gt; interdit &gt; tout\.<\/blockquote>/,
      );
      assert.doesNotMatch(tgBody.text, /<Dupont>|<Rénovation>|<pro>|<b>injection<\/b>/);
    } finally {
      await srv.close();
    }

    // Repli sur valeur brute (échappée) + troncature propre <= 4096 sans casser </blockquote> ni &amp;
    const huge = formatTelegramMessage({
      ...VALID_PAYLOAD,
      situation: '<custom & situation>',
      description: 'A & <B> '.repeat(1000),
    });
    assert.ok(huge.length <= 4096, `length=${huge.length}`);
    assert.match(huge, /• <b>Situation :<\/b> &lt;custom &amp; situation&gt;/);
    assert.ok(huge.endsWith('…</blockquote>'));
    assert.doesNotMatch(huge, /&[a-z]*…<\/blockquote>/);
  });

  test('soumission allégée (champs facultatifs vides + téléphone seul) acceptée et formatée sans lignes vides', async () => {
    const srv = await startTestServer();
    try {
      const { token } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
      srv.advance(4_000);
      const res = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Claire Durand',
          company: '',
          phone: '06 11 22 33 44',
          email: '',
          city: 'Meaux',
          trade: 'Plombier',
          situation: '',
          description: 'Je souhaite créer un premier site simple pour mon activité.',
          delay: '',
          budget: '',
          consent: 'on',
          website: '',
          token,
        }),
      });
      assert.equal(res.status, 200);
      assert.equal(srv.tgCalls.length, 1);
      const tgBody = JSON.parse(String(srv.tgCalls[0].init.body));
      assert.match(tgBody.text, /• <b>Nom :<\/b> Claire Durand/);
      assert.match(tgBody.text, /• <b>Tél\. :<\/b> 06 11 22 33 44/);
      assert.doesNotMatch(tgBody.text, /Entreprise|E-mail|📋 <b>Projet<\/b>|Situation|Délai|Budget/);
      assert.match(tgBody.text, /<blockquote>Je souhaite créer un premier site simple pour mon activité\.<\/blockquote>/);
    } finally {
      await srv.close();
    }
  });

  test('honeypot rempli : renvoie 200 silencieusement sans appeler Telegram', async () => {
    const srv = await startTestServer();
    try {
      const res = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, website: 'https://spam.invalid' }),
      });
      assert.equal(res.status, 200);
      assert.deepEqual(await res.json(), { ok: true });
      assert.equal(srv.tgCalls.length, 0);
    } finally {
      await srv.close();
    }
  });

  test('soumission trop rapide (< 3s) rejetée (429) sans appeler Telegram', async () => {
    const srv = await startTestServer();
    try {
      const { token } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
      srv.advance(1_500);
      const res = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, token }),
      });
      assert.equal(res.status, 429);
      const json = (await res.json()) as { code: string };
      assert.equal(json.code, 'too_fast');
      assert.equal(srv.tgCalls.length, 0);
    } finally {
      await srv.close();
    }
  });

  test('replay de jeton rejeté (400) ; jeton expiré (> 2h) rejeté (400)', async () => {
    const srv = await startTestServer();
    try {
      const { token } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
      srv.advance(5_000);
      const first = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, token }),
      });
      assert.equal(first.status, 200);

      const replay = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, token }),
      });
      assert.equal(replay.status, 400);
      assert.equal(((await replay.json()) as { code: string }).code, 'token_reused');
      assert.equal(srv.tgCalls.length, 1);

      const { token: oldTok } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
      srv.advance(2 * 60 * 60 * 1000 + 1_000);
      const expired = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.2' },
        body: JSON.stringify({ ...VALID_PAYLOAD, token: oldTok }),
      });
      assert.equal(expired.status, 400);
      assert.equal(((await expired.json()) as { code: string }).code, 'token_expired');
    } finally {
      await srv.close();
    }
  });

  test('Origin invalide ou absente rejetée (403) ; localhost autorisé uniquement hors prod', async () => {
    const prod = await startTestServer({ env: { NODE_ENV: 'production' } });
    try {
      for (const origin of ['', 'https://evil.example', 'http://localhost:4330']) {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (origin) headers.Origin = origin;
        const res = await fetch(`${prod.baseUrl}/api/contact`, {
          method: 'POST',
          headers,
          body: JSON.stringify(VALID_PAYLOAD),
        });
        assert.equal(res.status, 403, `prod origin="${origin}"`);
      }
    } finally {
      await prod.close();
    }

    const dev = await startTestServer({ env: { NODE_ENV: 'development' } });
    try {
      const { token } = (await (await fetch(`${dev.baseUrl}/api/contact-token`)).json()) as { token: string };
      dev.advance(4_000);
      const res = await fetch(`${dev.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'http://localhost:4330', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, token }),
      });
      assert.equal(res.status, 200);
    } finally {
      await dev.close();
    }
  });

  test('body > 16 Ko rejeté (413) et mauvais Content-Type rejeté (415)', async () => {
    const srv = await startTestServer();
    try {
      const wrongType = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'text/plain' },
        body: 'hello',
      });
      assert.equal(wrongType.status, 415);

      const bigRes = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, description: 'a'.repeat(17_000) }),
      });
      assert.equal(bigRes.status, 413);
    } finally {
      await srv.close();
    }
  });

  test('champs invalides rejetés (400) avec détails, sans appeler Telegram', async () => {
    const srv = await startTestServer();
    try {
      const { token } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
      srv.advance(4_000);
      const res = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, phone: '123', email: 'not-an-email', budget: 'hacked', token }),
      });
      assert.equal(res.status, 400);
      const json = (await res.json()) as { errors: Record<string, string> };
      assert.deepEqual(Object.keys(json.errors).sort(), ['budget', 'email', 'phone']);
      assert.equal(srv.tgCalls.length, 0);
    } finally {
      await srv.close();
    }
  });

  test('rate-limiting par IP (max 3 / 15 min) et global (max 30 / heure) → 429', async () => {
    const srv = await startTestServer();
    try {
      for (let i = 0; i < 3; i++) {
        const { token } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
        srv.advance(4_000);
        const r = await fetch(`${srv.baseUrl}/api/contact`, {
          method: 'POST',
          headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json', 'cf-connecting-ip': '203.0.113.10' },
          body: JSON.stringify({ ...VALID_PAYLOAD, token }),
        });
        assert.equal(r.status, 200);
      }
      const { token: t4 } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
      srv.advance(4_000);
      const limitedIp = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json', 'cf-connecting-ip': '203.0.113.10' },
        body: JSON.stringify({ ...VALID_PAYLOAD, token: t4 }),
      });
      assert.equal(limitedIp.status, 429);
      assert.ok(Number(limitedIp.headers.get('retry-after')) >= 1);

      // 27 autres requêtes depuis des IP distinctes (total global = 30) puis la 31e → 429 global
      for (let i = 0; i < 27; i++) {
        const { token } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
        srv.advance(4_000);
        const r = await fetch(`${srv.baseUrl}/api/contact`, {
          method: 'POST',
          headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json', 'x-forwarded-for': `198.51.100.${i + 20}` },
          body: JSON.stringify({ ...VALID_PAYLOAD, token }),
        });
        assert.equal(r.status, 200);
      }
      const { token: t31 } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
      srv.advance(4_000);
      const limitedGlobal = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.250' },
        body: JSON.stringify({ ...VALID_PAYLOAD, token: t31 }),
      });
      assert.equal(limitedGlobal.status, 429);
    } finally {
      await srv.close();
    }
  });

  test('absence de TELEGRAM_BOT_TOKEN → 503 clair sans fuite', async () => {
    const srv = await startTestServer({
      env: { NODE_ENV: 'production', TELEGRAM_BOT_TOKEN: '', TELEGRAM_CHAT_ID: '' },
    });
    try {
      const { token } = (await (await fetch(`${srv.baseUrl}/api/contact-token`)).json()) as { token: string };
      srv.advance(4_000);
      const res = await fetch(`${srv.baseUrl}/api/contact`, {
        method: 'POST',
        headers: { Origin: 'https://jvnr.fr', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...VALID_PAYLOAD, token }),
      });
      assert.equal(res.status, 503);
      const text = await res.text();
      assert.doesNotMatch(text, /TELEGRAM_BOT_TOKEN|api\.telegram\.org/);
      const json = JSON.parse(text) as { ok: boolean; error: string };
      assert.equal(json.ok, false);
      assert.ok(json.error.length > 0);
    } finally {
      await srv.close();
    }
  });
});

describe('server.mjs — fichiers statiques, sécurité, cache et anti path-traversal', () => {
  test('sert / avec en-têtes de sécurité et compression gzip', async () => {
    const srv = await startTestServer();
    try {
      const r = await rawGet(srv.port, '/', { 'Accept-Encoding': 'gzip' });
      assert.equal(r.status, 200);
      const csp = String(r.headers['content-security-policy']);
      assert.match(csp, /script-src 'self' https:\/\/analytics\.jvnr\.fr(?:;|$)/);
      assert.match(csp, /connect-src 'self' https:\/\/analytics\.jvnr\.fr(?:;|$)/);
      assert.match(csp, /frame-ancestors 'none'/);
      assert.doesNotMatch(csp, /unsafe-inline|\*/);
      assert.equal(r.headers['x-content-type-options'], 'nosniff');
      assert.equal(r.headers['referrer-policy'], 'strict-origin-when-cross-origin');
      assert.equal(r.headers['permissions-policy'], 'camera=(), microphone=(), geolocation=()');
      assert.equal(r.headers['x-frame-options'], 'DENY');
      assert.equal(r.headers['content-encoding'], 'gzip');
    } finally {
      await srv.close();
    }
  });

  test('Cache-Control immutable sur /_astro/ et /exemples/<slug>/_astro/', async () => {
    const srv = await startTestServer();
    try {
      const r1 = await fetch(`${srv.baseUrl}/_astro/app.abc123.js`);
      assert.equal(r1.status, 200);
      assert.equal(r1.headers.get('cache-control'), 'public, max-age=31536000, immutable');

      const r2 = await fetch(`${srv.baseUrl}/exemples/paysage/_astro/demo.xyz.css`);
      assert.equal(r2.status, 200);
      assert.equal(r2.headers.get('cache-control'), 'public, max-age=31536000, immutable');
    } finally {
      await srv.close();
    }
  });

  test('redirection dossier, page 404.html avec HTTP 404, et blocage path-traversal', async () => {
    const srv = await startTestServer();
    try {
      const dirNoSlash = await fetch(`${srv.baseUrl}/exemples/paysage`, { redirect: 'manual' });
      assert.equal(dirNoSlash.status, 301);
      assert.equal(dirNoSlash.headers.get('location'), '/exemples/paysage/');

      const dirWithSlash = await fetch(`${srv.baseUrl}/exemples/paysage/`);
      assert.equal(dirWithSlash.status, 200);
      assert.match(await dirWithSlash.text(), /Démo paysage/);

      const missing = await fetch(`${srv.baseUrl}/n-existe-pas/`);
      assert.equal(missing.status, 404);
      assert.match(await missing.text(), /Page introuvable/);

      for (const badPath of ['/%2e%2e/secret.txt', '/..%2fsecret.txt', '/exemples/../../secret.txt']) {
        const res = await rawGet(srv.port, badPath);
        assert.equal(res.status, 403, `path=${badPath}`);
        assert.doesNotMatch(res.body.toString('utf8'), /TOP_SECRET/);
      }
    } finally {
      await srv.close();
    }
  });

  test('conserve intégralement les paramètres UTM sur /, /contact/ et /exemples/renovation/ (avec ou sans / final)', async () => {
    const srv = await startTestServer();
    try {
      const utm = '?utm_source=email&utm_medium=prospection&utm_campaign=vague_2026_12_11&utm_content=exemple_renovation';

      const homeRes = await fetch(`${srv.baseUrl}/${utm}`, { redirect: 'manual' });
      assert.equal(homeRes.status, 200);
      assert.match(await homeRes.text(), /Bonjour jvnr/);

      const contactNoSlash = await fetch(`${srv.baseUrl}/contact${utm}`, { redirect: 'manual' });
      assert.equal(contactNoSlash.status, 301);
      assert.equal(contactNoSlash.headers.get('location'), `/contact/${utm}`);

      const contactWithSlash = await fetch(`${srv.baseUrl}/contact/${utm}`, { redirect: 'manual' });
      assert.equal(contactWithSlash.status, 200);
      assert.match(await contactWithSlash.text(), /Page contact/);

      const demoNoSlash = await fetch(`${srv.baseUrl}/exemples/renovation${utm}`, { redirect: 'manual' });
      assert.equal(demoNoSlash.status, 301);
      assert.equal(demoNoSlash.headers.get('location'), `/exemples/renovation/${utm}`);

      const demoWithSlash = await fetch(`${srv.baseUrl}/exemples/renovation/${utm}`, { redirect: 'manual' });
      assert.equal(demoWithSlash.status, 200);
      assert.match(await demoWithSlash.text(), /Démo rénovation/);
    } finally {
      await srv.close();
    }
  });
});
