// Значки сайта из знака «Э». Запуск: npm run icons
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
const d = readFileSync('src/components/Sign.astro', 'utf8').match(/ d="([^"]+)"/)[1];
const icon = (r) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="${r}" fill="#2e1b11"/><path transform="translate(16.7 14.3) scale(1.315)" fill="#f0e9dc" fill-rule="evenodd" d="${d}"/></svg>\n`;
writeFileSync('public/favicon.svg', icon(18));
await sharp(Buffer.from(icon(18)), { density: 288 }).resize(96, 96).png().toFile('public/favicon.png');
await sharp(Buffer.from(icon(0)), { density: 288 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');
