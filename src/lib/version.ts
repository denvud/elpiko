import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Метка версии в адресе файла: после правки style.css посетители сразу получат новый файл, а не старый из памяти браузера. */
export const versioned = (file: string) =>
  import.meta.env.DEV ? file : `${file}?v=${createHash('md5').update(readFileSync(join(process.cwd(), 'public', file))).digest('hex').slice(0, 8)}`;
