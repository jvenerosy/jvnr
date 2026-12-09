import { site } from '../config';
const pages = ['', 'exemples/', 'offre/', 'methode/', 'a-propos/', 'contact/', 'mentions-legales/', 'confidentialite/'];
export const GET = () => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${new URL(p, site.domain + '/')}</loc></url>`).join('\n')}\n</urlset>\n`,
  { headers: { 'Content-Type': 'application/xml' } },
);
