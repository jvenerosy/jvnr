import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // À remplacer par le domaine réel du client (sert aux URL canoniques).
  site: 'https://demo.example.fr',
  // Scripts en fichiers séparés (pas inline) pour permettre une CSP stricte (voir nginx.conf).
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
