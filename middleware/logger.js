import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'requests.log');

export function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', async () => {
    const line = `${new Date().toISOString()} [${req.id}] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`;
    console.log(line);
    try {
      await mkdir(LOG_DIR, { recursive: true });
      await appendFile(LOG_FILE, line + '\n');
    } catch (err) {
      console.error('Log write failed:', err.message);
    }
  });
  next();
}