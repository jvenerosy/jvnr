import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { site } from './src/config.ts';

export default defineConfig({
  // Domaine lu dans src/config.ts (URL canoniques, sitemap, Open Graph).
  site: site.domain,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  // Scripts en fichiers séparés (pas inline) pour permettre une CSP stricte (voir nginx.conf).
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
