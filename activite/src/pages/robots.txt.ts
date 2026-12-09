import { site } from '../config';
export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site.domain)}\n`, { headers: { 'Content-Type': 'text/plain' } });
