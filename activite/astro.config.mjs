import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { existsSync } from 'node:fs';
import { site } from './src/config.ts';

// En dev seulement : les démos (public/exemples/<slug>/, voir scripts/build-demos.mjs) sont des sites statiques ;
// /exemples/paysage/devis/ doit servir public/exemples/paysage/devis/index.html, comme nginx et `astro preview`.
const demoIndex = {
  name: 'demo-index',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const path = (req.url ?? '').split('?')[0];
      if (/^\/exemples\/[a-z-]+\/(?:[\w-]+\/)*$/.test(path) && existsSync(new URL(`./public${path}index.html`, import.meta.url)))
        req.url = `${path}index.html`;
      next();
    });
  },
};

export default defineConfig({
  // Domaine lu dans src/config.ts (URL canoniques, sitemap, Open Graph).
  site: site.domain,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  // Scripts en fichiers séparés (pas inline) pour permettre une CSP stricte (voir nginx.conf).
  vite: { plugins: [tailwindcss(), demoIndex], build: { assetsInlineLimit: 0 } },
});
