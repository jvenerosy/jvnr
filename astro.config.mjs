import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Template choisi au build : THEME=carnet (défaut), paysage, electricite ou terrassement.
// Le thème « carnet » lit content/ ; les autres lisent demos/<thème>/ (même liste de fichiers).
const theme = process.env.THEME || 'carnet';
const contentDir = theme === 'carnet' ? 'content' : `demos/${theme}`;
if (!/^[a-z-]+$/.test(theme) || !existsSync(new URL(`./${contentDir}/entreprise.json`, import.meta.url)))
  throw new Error(`THEME inconnu « ${theme} » : dossier ${contentDir}/ introuvable.`);

// Démos servies sous un sous-chemin du site jvnr (activite/scripts/build-demos.mjs) :
// BASE=/exemples/<slug>/, OUT_DIR=<dossier de sortie>, BACK_URL=<lien « Retour à jvnr » du bandeau de démo>.
export default defineConfig({
  base: process.env.BASE || '/',
  outDir: process.env.OUT_DIR || './dist',
  // À remplacer par le domaine réel du client (sert aux URL canoniques).
  site: 'https://demo.example.fr',
  // Scripts en fichiers séparés (pas inline) pour permettre une CSP stricte (voir nginx.conf).
  vite: {
    plugins: [tailwindcss()],
    build: { assetsInlineLimit: 0 },
    resolve: { alias: { '@content': fileURLToPath(new URL(`./${contentDir}`, import.meta.url)) } },
    define: { 'import.meta.env.THEME': JSON.stringify(theme), 'import.meta.env.BACK_URL': JSON.stringify(process.env.BACK_URL || '') },
  },
});
