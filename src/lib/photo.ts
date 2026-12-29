import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'public/img');
const seen = new Map<string, { width: number; height: number }>();

/** Ширина и высота WebP из заголовка файла: их не нужно вписывать руками. */
export function size(name: string) {
  const was = seen.get(name);
  if (was) return was;
  const file = join(DIR, `${name}.webp`);
  if (!existsSync(file)) throw new Error(`Нет снимка public/img/${name}.webp`);
  const b = readFileSync(file), kind = b.toString('latin1', 12, 16);
  let width: number, height: number;
  if (kind === 'VP8X') { width = b.readUIntLE(24, 3) + 1; height = b.readUIntLE(27, 3) + 1; }
  else if (kind === 'VP8L') { const n = b.readUInt32LE(21); width = (n & 0x3fff) + 1; height = ((n >> 14) & 0x3fff) + 1; }
  else { width = b.readUInt16LE(26) & 0x3fff; height = b.readUInt16LE(28) & 0x3fff; }
  const r = { width, height };
  seen.set(name, r);
  return r;
}

/** Адрес, размеры и малая копия снимка. Малая копия лежит рядом: ital.webp и ital-s.webp. */
export function photo(name: string) {
  const s = size(name), small = existsSync(join(DIR, `${name}-s.webp`));
  return {
    src: `img/${name}.webp`,
    srcset: small ? `img/${name}-s.webp ${size(`${name}-s`).width}w, img/${name}.webp ${s.width}w` : undefined,
    ...s,
  };
}
export const ratio = (name: string) => { const s = size(name); return +(s.width / s.height).toFixed(3); };
