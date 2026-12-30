import type { APIRoute } from 'astro';
import site from '../data/site.json';
import { designers, directions, products, projects, studios } from '../lib/data';

export const GET: APIRoute = () => {
  const files = ['', 'obekty.html', 'uslugi.html', ...directions.map((d) => `${d.slug}.html`), ...products.map((p) => `${p.slug}.html`), 'masterskaya.html', 'biznesu.html', 'dizajneram.html', 'kompaniya.html', 'kontakty.html', 'karta-sajta.html',
    ...projects.map((p) => `obekt-${p.slug}.html`), ...designers.filter((d) => !d.sample).map((d) => `dizajner-${d.slug}.html`), ...studios.filter((s) => !s.sample).map((s) => `studiya-${s.slug}.html`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files.map((f) => `<url><loc>${site.url}/${f}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
