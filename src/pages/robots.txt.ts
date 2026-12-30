import type { APIRoute } from 'astro';
import site from '../data/site.json';

export const GET: APIRoute = () => new Response(site.openToSearch
  ? `User-agent: *\nAllow: /\nClean-param: etext&yclid&ysclid&utm_source&utm_medium&utm_campaign&utm_content&utm_term&massiv&ruchnoi\n\nSitemap: ${site.url}/sitemap.xml\n`
  : '# Сайт в разработке: закрыт от индексации. Открыть: openToSearch в src/data/site.json\nUser-agent: *\nDisallow: /\n');
