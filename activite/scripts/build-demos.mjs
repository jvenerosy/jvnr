// Construit les 4 sites témoins (template à la racine du dépôt) sous /exemples/<slug>/ du site jvnr.
// Sortie : activite/public/exemples/<slug>/ (ignoré par git), servie telle quelle par `astro dev` et copiée par `astro build`.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { demos } from '../src/demos.ts';
import { rewriteDir } from './rewrite-base.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
for (const [slug, theme] of Object.entries(demos)) {
  const base = `/exemples/${slug}/`;
  const out = fileURLToPath(new URL(`../public${base}`, import.meta.url));
  rmSync(out, { recursive: true, force: true });
  execFileSync('npx', ['astro', 'build', '--silent'], {
    cwd: root, stdio: 'inherit',
    env: {
      ...process.env,
      THEME: theme,
      BASE: base,
      OUT_DIR: out,
      BACK_URL: '/',
      UMAMI_SCRIPT_URL: 'https://analytics.jvnr.fr/script.js',
      UMAMI_WEBSITE_ID: '5f1a2ae4-4444-4bdc-979c-2ea0f4ecfdd4',
    },
  });
  // Astro préfixe ses propres fichiers (/_astro/) ; le template écrit ses liens en dur (« /devis/ », « /fonts/… »).
  rewriteDir(out, base);
  console.log(`démo ${slug} (THEME=${theme}) → ${base}`);
}
