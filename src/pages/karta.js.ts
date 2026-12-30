// Скрипт карты. Метки берутся из src/data/projects.json и src/data/site.json, подложка из src/map/base.json
import type { APIRoute } from 'astro';
import code from '../map/karta.js?raw';
import base from '../map/base.json';
import site from '../data/site.json';
import { projects } from '../lib/data';
import { photo } from '../lib/photo';
import { nb } from '../lib/text';

// проекция Меркатора, метры от северо-западного угла карты
const rad = (d: number) => (d * Math.PI) / 180, K = Math.cos(rad(59.94)) * 6378137;
const my = (lat: number) => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2));
const point = (lat: number, lon: number) => [Math.round(rad(lon - 29) * K), Math.round((my(60.36) - my(lat)) * K)];
const route = (p: { lat: number; lon: number }) => `https://yandex.ru/maps/?rtext=~${p.lat},${p.lon}&rtt=auto`;
const { office, workshop } = site;

export const GET: APIRoute = () => {
  const o = Object.fromEntries(projects.filter((p) => p.map).map((p) => [p.slug, p.map!.map((m) => [...point(m.lat, m.lon), nb(m.label)])]));
  // снимки проекта для карточки на карте: первым тот же, что в списке, дальше по порядку страницы, малые копии
  const small = (n: string) => (photo(n).srcset ? `${n}-s` : n);
  const f = Object.fromEntries(projects.map((p) => [p.slug, [...new Set([p.card.photo, p.hero.photo, ...p.rows.flatMap((r) => r.photos)])].map(small)]));
  const w = Object.fromEntries(projects.map((p) => [p.slug, nb(p.items)]));
  const c = {
    ofis: [...point(office.lat, office.lon), 'Офис', nb(`${office.address}, <em>${office.place}</em>, ${office.room}`), route(office), nb(office.hours)],
    zavod: [...point(workshop.lat, workshop.lon), 'Производство', nb(workshop.address), route(workshop), nb(workshop.hours)],
  };
  return new Response(code.replace('__BASE__', () => JSON.stringify(base)).replace('__POINTS__', () => JSON.stringify({ o, c, f, w })), { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
};
