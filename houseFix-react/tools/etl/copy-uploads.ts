import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const SRC = 'C:/Users/danie/Downloads/houseFix/houseFix/storage/app/public';
const DST = resolve(__dirname, '../../apps/api/storage/uploads');

if (!existsSync(SRC)) {
  console.log(`[uploads] source missing, skipping: ${SRC}`);
  process.exit(0);
}

mkdirSync(DST, { recursive: true });
cpSync(SRC, DST, { recursive: true });
console.log(`[uploads] copied ${SRC} → ${DST}`);
