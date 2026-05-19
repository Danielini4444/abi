import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const UPLOAD_ROOT = resolve(__dirname, '../../storage/uploads');
export const INVENTORY_DIR = resolve(UPLOAD_ROOT, 'inventory');
mkdirSync(INVENTORY_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: INVENTORY_DIR,
  filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`),
});

export const inventoryUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    if (!ok) cb(new Error('Solo se permiten JPG/PNG/WebP'));
    else cb(null, true);
  },
});
