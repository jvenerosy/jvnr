// Préfixe par `base` les URL racine (« /devis/ », « /images/x.jpg », url(/fonts/…)) des fichiers HTML et CSS d'un build.
// Ne touche ni aux URL déjà préfixées, ni aux // (protocole implicite), ni aux balises marquées data-keep-href.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function prefix(url, base) {
  if (!url.startsWith('/') || url.startsWith('//') || url.startsWith(base)) return url;
  return base + url.slice(1);
}

export function rewriteHtml(html, base) {
  return html.replace(/<[a-zA-Z][^>]*>/g, (tag) =>
    tag.includes('data-keep-href') ? tag : tag.replace(/\b(href|src|action|poster)="([^"]*)"/g, (_, a, v) => `${a}="${prefix(v, base)}"`));
}

export function rewriteCss(css, base) {
  return css.replace(/url\((["']?)(\/[^)"']*)\1\)/g, (_, q, v) => `url(${q}${prefix(v, base)}${q})`);
}

export function rewriteDir(dir, base) {
  for (const e of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (!e.isFile() || !/\.(html|css)$/.test(e.name)) continue;
    const f = join(e.parentPath, e.name);
    const s = readFileSync(f, 'utf8');
    writeFileSync(f, e.name.endsWith('.css') ? rewriteCss(s, base) : rewriteHtml(s, base));
  }
}
