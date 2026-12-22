import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'products.json');

async function readAll() {
  let raw;
  try {
    raw = await readFile(DATA_FILE, 'utf-8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      await mkdir(DATA_DIR, { recursive: true });
      await writeFile(DATA_FILE, '[]', 'utf-8');
      return [];
    }
    throw err;
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error('Data file contains invalid JSON'); // станет ответом 500
  }
  if (!Array.isArray(data)) throw new Error('Data file must contain an array');
  return data;
}

async function writeAll(items) {
  await writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

// очередь записи: операции чтение-изменение-запись выполняются строго по одной
let queue = Promise.resolve();
function enqueue(task) {
  const run = queue.then(task);
  queue = run.catch(() => {}); // упавшая запись не ломает следующие
  return run;
}

export const findAll = () => readAll();

export async function findById(id) {
  const items = await readAll();
  return items.find((p) => p.id === id) ?? null;
}

export function insert(product) {
  return enqueue(async () => {
    const items = await readAll();
    items.push(product);
    await writeAll(items);
    return product;
  });
}

export function update(id, product) {
  return enqueue(async () => {
    const items = await readAll();
    const i = items.findIndex((p) => p.id === id);
    if (i === -1) return null;
    items[i] = product;
    await writeAll(items);
    return product;
  });
}

export function remove(id) {
  return enqueue(async () => {
    const items = await readAll();
    const next = items.filter((p) => p.id !== id);
    if (next.length === items.length) return false;
    await writeAll(next);
    return true;
  });
}