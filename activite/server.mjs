// Micro-serveur HTTP natif Node 24 : fichiers statiques de dist/ + API /api/contact (anti-bot + Telegram).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { brotliCompress, gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { site } from './src/config.ts';
import { validateContact } from './src/lib/contact.ts';
import { formOptions } from './src/data/contenu.ts';

const gzipAsync = promisify(gzip);
const brotliAsync = promisify(brotliCompress);

const MAX_BODY_BYTES = 16 * 1024;
const MIN_HUMAN_MS = 3_000;
const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;
const WINDOW_15M_MS = 15 * 60 * 1000;
const WINDOW_1H_MS = 60 * 60 * 1000;
const WINDOW_24H_MS = 24 * 60 * 60 * 1000;
const MAX_PER_IP_15M = 3;
const MAX_PER_IP_24H = 10;
const MAX_GLOBAL_1H = 30;
const MAX_TRACKED_IPS = 5_000;
const MAX_USED_TOKENS = 10_000;
const TELEGRAM_TIMEOUT_MS = 8_000;
const TELEGRAM_MAX_LENGTH = 4_096;
const TELEGRAM_MAX_FIELD_LENGTH = 350;

const CONTACT_FIELDS = [
  'name', 'company', 'phone', 'email', 'city', 'trade',
  'situation', 'description', 'delay', 'budget', 'consent',
];

const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' https: data:; script-src 'self' https://analytics.jvnr.fr; style-src 'self'; connect-src 'self' https://analytics.jvnr.fr; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Frame-Options': 'DENY',
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

const COMPRESSIBLE = /^(?:text\/|application\/(?:javascript|json|xml)|image\/svg\+xml)/;
const IMMUTABLE_PATH = /^\/(?:exemples\/[^/]+\/)?_astro\//;
const LOCALHOST_ORIGIN = /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/;

function isAllowedOrigin(origin, env) {
  if (typeof origin !== 'string' || !origin) return false;
  const siteOrigin = new URL(site.domain).origin;
  if (origin === siteOrigin) return true;
  if (env.ALLOWED_ORIGIN) {
    const allowed = env.ALLOWED_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean);
    if (allowed.includes(origin)) return true;
  }
  if (env.NODE_ENV !== 'production' && LOCALHOST_ORIGIN.test(origin)) return true;
  return false;
}

function getClientIp(req) {
  const cf = req.headers['cf-connecting-ip'];
  if (typeof cf === 'string' && cf.trim()) return cf.trim();
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    const first = xff.split(',')[0].trim();
    if (first) return first;
  }
  return req.socket?.remoteAddress || 'unknown';
}

function labelFor(list, value) {
  return list.find((o) => o.value === value)?.label ?? value;
}

function cleanLine(v) {
  return String(v ?? '').replace(/\r\n?/g, '\n').trim();
}

export function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>]/g, (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'));
}

function truncateForHtml(raw, maxLen) {
  const escaped = escapeHtml(raw);
  if (escaped.length <= maxLen) return escaped;
  if (maxLen <= 0) return '';
  if (maxLen === 1) return '…';
  const limit = maxLen - 1;
  let out = '';
  for (const ch of raw) {
    const piece = escapeHtml(ch);
    if (out.length + piece.length > limit) break;
    out += piece;
  }
  return `${out.trimEnd()}…`;
}

export function formatTelegramMessage(fields) {
  const siteHost = new URL(site.domain).host;
  const field = (v) => truncateForHtml(cleanLine(v), TELEGRAM_MAX_FIELD_LENGTH);
  const option = (list, v) => field(labelFor(list, cleanLine(v)));
  const has = (v) => cleanLine(v).length > 0;

  const contactLines = [
    `• <b>Nom :</b> ${field(fields.name)}`,
    has(fields.company) && `• <b>Entreprise :</b> ${field(fields.company)}`,
    `• <b>Métier :</b> ${field(fields.trade)}`,
    `• <b>Commune :</b> ${field(fields.city)}`,
    has(fields.phone) && `• <b>Tél. :</b> ${field(fields.phone)}`,
    has(fields.email) && `• <b>E-mail :</b> ${field(fields.email)}`,
  ].filter(Boolean);

  const projectLines = [
    has(fields.situation) && `• <b>Situation :</b> ${option(formOptions.situations, fields.situation)}`,
    has(fields.delay) && `• <b>Délai :</b> ${option(formOptions.delays, fields.delay)}`,
    has(fields.budget) && `• <b>Budget :</b> ${option(formOptions.budgets, fields.budget)}`,
  ].filter(Boolean);

  const prefix = [
    `📩 <b>Nouvelle demande — ${escapeHtml(siteHost)}</b>`,
    '',
    '👤 <b>Contact</b>',
    ...contactLines,
    ...(projectLines.length ? ['', '📋 <b>Projet</b>', ...projectLines] : []),
    '',
    '💬 <b>Message</b>',
    '<blockquote>',
  ].join('\n');

  const suffix = '</blockquote>';
  const descBudget = Math.max(0, TELEGRAM_MAX_LENGTH - prefix.length - suffix.length);
  const description = truncateForHtml(cleanLine(fields.description), descBudget);
  return `${prefix}${description}${suffix}`;
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': body.length,
    ...extraHeaders,
  });
  res.end(body);
}

async function readJsonBody(req) {
  const lenHeader = req.headers['content-length'];
  if (lenHeader !== undefined) {
    const declared = Number(lenHeader);
    if (!Number.isFinite(declared) || declared < 0 || declared > MAX_BODY_BYTES) {
      return { status: 413, error: 'Requête trop volumineuse.' };
    }
  }
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      req.resume();
      return { status: 413, error: 'Requête trop volumineuse.' };
    }
    chunks.push(chunk);
  }
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { status: 400, error: 'Corps JSON invalide.' };
    }
    return { data: parsed };
  } catch {
    return { status: 400, error: 'Corps JSON invalide.' };
  }
}

function cacheControlFor(pathname, mime) {
  if (IMMUTABLE_PATH.test(pathname)) return 'public, max-age=31536000, immutable';
  if (mime.startsWith('text/html') || mime.startsWith('application/xml') || mime.startsWith('text/plain')) {
    return 'no-cache';
  }
  return 'public, max-age=3600';
}

/**
 * @param {{
 *   distDir?: string,
 *   env?: Record<string, string | undefined>,
 *   now?: () => number,
 *   fetch?: typeof globalThis.fetch,
 * }} [options]
 */
export function createApp(options = {}) {
  const distDir = resolve(options.distDir ?? fileURLToPath(new URL('./dist', import.meta.url)));
  const env = options.env ?? process.env;
  const now = options.now ?? (() => Date.now());
  const fetchImpl = options.fetch ?? globalThis.fetch;

  const rawSecret = env.FORM_TOKEN_SECRET || env.TELEGRAM_BOT_TOKEN || randomBytes(32).toString('hex');
  const tokenKey = createHash('sha256').update(`jvnr:contact-token:v1:${rawSecret}`).digest();

  /** @type {Map<string, number>} nonce -> expiresAt */
  const usedTokens = new Map();
  /** @type {Map<string, number[]>} ip -> timestamps (within 24h) */
  const ipHits = new Map();
  /** @type {number[]} global timestamps (within 1h) */
  let globalHits = [];

  function sign(ts, nonce) {
    return createHmac('sha256', tokenKey).update(`${ts}.${nonce}`).digest('base64url');
  }

  function issueToken() {
    const ts = String(now());
    const nonce = randomBytes(16).toString('base64url');
    return `${ts}.${nonce}.${sign(ts, nonce)}`;
  }

  function purgeUsedTokens(t) {
    for (const [nonce, exp] of usedTokens) {
      if (exp <= t) usedTokens.delete(nonce);
    }
    while (usedTokens.size > MAX_USED_TOKENS) {
      const oldest = usedTokens.keys().next().value;
      usedTokens.delete(oldest);
    }
  }

  function checkAndRecordIpRate(ip, t) {
    const cutoff24h = t - WINDOW_24H_MS;
    const cutoff15m = t - WINDOW_15M_MS;
    if (ipHits.size >= MAX_TRACKED_IPS) {
      for (const [k, list] of ipHits) {
        const fresh = list.filter((ts) => ts > cutoff24h);
        if (fresh.length) ipHits.set(k, fresh);
        else ipHits.delete(k);
      }
      while (ipHits.size >= MAX_TRACKED_IPS) {
        const oldest = ipHits.keys().next().value;
        ipHits.delete(oldest);
      }
    }
    const recent24h = (ipHits.get(ip) ?? []).filter((ts) => ts > cutoff24h);
    const recent15m = recent24h.filter((ts) => ts > cutoff15m);
    if (recent15m.length >= MAX_PER_IP_15M) {
      const retryAfter = Math.max(1, Math.ceil((recent15m[0] + WINDOW_15M_MS - t) / 1000));
      ipHits.set(ip, recent24h);
      return { limited: true, retryAfter };
    }
    if (recent24h.length >= MAX_PER_IP_24H) {
      const retryAfter = Math.max(1, Math.ceil((recent24h[0] + WINDOW_24H_MS - t) / 1000));
      ipHits.set(ip, recent24h);
      return { limited: true, retryAfter };
    }
    recent24h.push(t);
    ipHits.set(ip, recent24h);
    return { limited: false };
  }

  function checkAndRecordGlobalRate(t) {
    const cutoff1h = t - WINDOW_1H_MS;
    globalHits = globalHits.filter((ts) => ts > cutoff1h);
    if (globalHits.length >= MAX_GLOBAL_1H) {
      const retryAfter = Math.max(1, Math.ceil((globalHits[0] + WINDOW_1H_MS - t) / 1000));
      return { limited: true, retryAfter };
    }
    globalHits.push(t);
    return { limited: false };
  }

  function verifyToken(token, t) {
    if (typeof token !== 'string') return { ok: false, status: 400, code: 'token_invalid', error: 'Jeton de sécurité manquant. Rechargez la page et réessayez.' };
    const parts = token.split('.');
    if (parts.length !== 3) return { ok: false, status: 400, code: 'token_invalid', error: 'Jeton de sécurité invalide. Rechargez la page et réessayez.' };
    const [tsStr, nonce, sig] = parts;
    if (!/^\d{10,16}$/.test(tsStr) || !/^[A-Za-z0-9_-]{8,64}$/.test(nonce) || !/^[A-Za-z0-9_-]{20,64}$/.test(sig)) {
      return { ok: false, status: 400, code: 'token_invalid', error: 'Jeton de sécurité invalide. Rechargez la page et réessayez.' };
    }
    const expected = Buffer.from(sign(tsStr, nonce));
    const received = Buffer.from(sig);
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
      return { ok: false, status: 400, code: 'token_invalid', error: 'Jeton de sécurité invalide. Rechargez la page et réessayez.' };
    }
    const ts = Number(tsStr);
    const age = t - ts;
    if (age < 0 || age > TOKEN_TTL_MS) {
      return { ok: false, status: 400, code: 'token_expired', error: 'Le formulaire a expiré. Rechargez la page et réessayez.' };
    }
    if (age < MIN_HUMAN_MS) {
      return { ok: false, status: 429, code: 'too_fast', error: 'Envoi trop rapide. Patientez quelques secondes avant de réessayer.' };
    }
    purgeUsedTokens(t);
    if (usedTokens.has(nonce)) {
      return { ok: false, status: 400, code: 'token_reused', error: 'Ce formulaire a déjà été envoyé. Rechargez la page pour envoyer une nouvelle demande.' };
    }
    usedTokens.set(nonce, ts + TOKEN_TTL_MS);
    return { ok: true };
  }

  async function handleContactPost(req, res) {
    if (!isAllowedOrigin(req.headers.origin, env)) {
      return sendJson(res, 403, { ok: false, error: 'Origine non autorisée.' });
    }
    const contentType = String(req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
    if (contentType !== 'application/json') {
      return sendJson(res, 415, { ok: false, error: 'Content-Type application/json requis.' });
    }
    const parsed = await readJsonBody(req);
    if (parsed.error) {
      return sendJson(res, parsed.status, { ok: false, error: parsed.error }, parsed.status === 413 ? { Connection: 'close' } : {});
    }
    const body = parsed.data;
    const t = now();

    const ipRate = checkAndRecordIpRate(getClientIp(req), t);
    if (ipRate.limited) {
      return sendJson(
        res,
        429,
        { ok: false, code: 'rate_limited', error: 'Trop de demandes envoyées. Merci de patienter ou de m’appeler directement.' },
        { 'Retry-After': String(ipRate.retryAfter) },
      );
    }

    // Honeypot : si rempli par un robot, succès silencieux sans appeler Telegram ni consommer le quota global.
    if (typeof body.website === 'string' ? body.website.trim().length > 0 : Boolean(body.website)) {
      return sendJson(res, 200, { ok: true });
    }

    const tokenCheck = verifyToken(body.token, t);
    if (!tokenCheck.ok) {
      return sendJson(res, tokenCheck.status, { ok: false, code: tokenCheck.code, error: tokenCheck.error });
    }

    const fields = {};
    for (const k of CONTACT_FIELDS) {
      fields[k] = typeof body[k] === 'string' ? body[k] : '';
    }
    const errors = validateContact(fields, formOptions);
    if (Object.keys(errors).length > 0) {
      return sendJson(res, 400, { ok: false, code: 'validation_error', error: 'Certains champs sont invalides.', errors });
    }

    const globalRate = checkAndRecordGlobalRate(t);
    if (globalRate.limited) {
      return sendJson(
        res,
        429,
        { ok: false, code: 'rate_limited', error: 'Le service reçoit trop de demandes actuellement. Merci de réessayer plus tard ou d’appeler directement.' },
        { 'Retry-After': String(globalRate.retryAfter) },
      );
    }

    const botToken = env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = env.TELEGRAM_CHAT_ID?.trim();
    if (!botToken || !chatId) {
      return sendJson(res, 503, {
        ok: false,
        code: 'not_configured',
        error: 'Le formulaire est temporairement indisponible. Merci de me contacter par téléphone ou par e-mail.',
      });
    }

    const text = formatTelegramMessage(fields);
    try {
      const tgRes = await fetchImpl(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
          link_preview_options: { is_disabled: true },
        }),
        signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
      });
      if (!tgRes.ok) {
        console.error(`[contact] Telegram HTTP ${tgRes.status}`);
        return sendJson(res, 502, { ok: false, error: 'L’envoi n’a pas abouti. Réessayez, ou appelez-moi directement.' });
      }
    } catch (err) {
      console.error(`[contact] Telegram error: ${err?.name ?? 'Error'}`);
      return sendJson(res, 502, { ok: false, error: 'L’envoi n’a pas abouti. Réessayez, ou appelez-moi directement.' });
    }

    return sendJson(res, 200, { ok: true });
  }

  async function sendFile(req, res, filePath, pathname, status = 200) {
    const raw = await readFile(filePath);
    const mime = MIME_TYPES[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
    const headers = {
      ...SECURITY_HEADERS,
      'Content-Type': mime,
      'Cache-Control': status === 404 ? 'no-cache' : cacheControlFor(pathname, mime),
    };

    let body = raw;
    if (raw.length >= 1024 && COMPRESSIBLE.test(mime)) {
      const ae = String(req.headers['accept-encoding'] ?? '');
      headers.Vary = 'Accept-Encoding';
      if (/\bbr\b/.test(ae)) {
        body = await brotliAsync(raw);
        headers['Content-Encoding'] = 'br';
      } else if (/\bgzip\b/.test(ae)) {
        body = await gzipAsync(raw);
        headers['Content-Encoding'] = 'gzip';
      }
    }
    headers['Content-Length'] = body.length;
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  }

  async function sendNotFound(req, res) {
    const notFoundPath = join(distDir, '404.html');
    try {
      await sendFile(req, res, notFoundPath, '/404.html', 404);
    } catch {
      const body = Buffer.from('404 Not Found\n', 'utf8');
      res.writeHead(404, {
        ...SECURITY_HEADERS,
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Content-Length': body.length,
      });
      res.end(req.method === 'HEAD' ? undefined : body);
    }
  }

  async function handleStatic(req, res, rawPath, search) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { ...SECURITY_HEADERS, Allow: 'GET, HEAD' });
      res.end();
      return;
    }

    let decoded;
    try {
      decoded = decodeURIComponent(rawPath);
    } catch {
      res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }

    if (decoded.includes('\0') || decoded.includes('\\')) {
      res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }

    // Refuse toute traversée explicite (« .. ») avant normalisation URL/path.
    if (decoded.split('/').some((seg) => seg === '..')) {
      res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    const rel = decoded.replace(/^\/+/, '');
    const resolved = resolve(distDir, rel);
    if (resolved !== distDir && !resolved.startsWith(distDir + sep)) {
      res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    let target = resolved;
    let info;
    try {
      info = await stat(target);
    } catch {
      return sendNotFound(req, res);
    }

    if (info.isDirectory()) {
      if (!decoded.endsWith('/')) {
        const cleanLocation = `/${rel}/${search}`;
        res.writeHead(301, { ...SECURITY_HEADERS, Location: cleanLocation, 'Cache-Control': 'no-cache' });
        res.end();
        return;
      }
      target = join(target, 'index.html');
      try {
        const idxInfo = await stat(target);
        if (!idxInfo.isFile()) return sendNotFound(req, res);
      } catch {
        return sendNotFound(req, res);
      }
    } else if (!info.isFile()) {
      return sendNotFound(req, res);
    }

    return sendFile(req, res, target, decoded, 200);
  }

  const server = createServer(async (req, res) => {
    try {
      const rawUrl = req.url ?? '/';
      const qIndex = rawUrl.indexOf('?');
      const rawPath = qIndex === -1 ? rawUrl : rawUrl.slice(0, qIndex);
      const search = qIndex === -1 ? '' : rawUrl.slice(qIndex);

      if (rawPath === '/api/contact-token') {
        if (req.method !== 'GET') {
          return sendJson(res, 405, { ok: false, error: 'Méthode non autorisée.' }, { Allow: 'GET' });
        }
        return sendJson(res, 200, { token: issueToken() });
      }

      if (rawPath === '/api/contact') {
        if (req.method !== 'POST') {
          return sendJson(res, 405, { ok: false, error: 'Méthode non autorisée.' }, { Allow: 'POST' });
        }
        return await handleContactPost(req, res);
      }

      return await handleStatic(req, res, rawPath, search);
    } catch (err) {
      console.error(`[server] Unhandled error: ${err?.name ?? 'Error'}`);
      if (!res.headersSent) {
        sendJson(res, 500, { ok: false, error: 'Erreur interne du serveur.' });
      } else {
        res.end();
      }
    }
  });

  server.headersTimeout = 10_000;
  server.requestTimeout = 15_000;
  return server;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? '0.0.0.0';
  const server = createApp();
  server.listen(port, host, () => {
    console.log(`jvnr server listening on http://${host}:${port}`);
  });
}
