import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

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
    throw new Error('Data file contains invalid JSON');
  }
  if (!Array.isArray(data)) {
    throw new Error('Data file must contain a JSON array');
  }
  return data;
}

export async function getAll(filters = {}) {
  const products = await readAll();
  if (filters.category) {
    const wanted = filters.category.toLowerCase();
    return products.filter((p) => String(p.category).toLowerCase() === wanted);
  }
  return products;
}

export async function getById(id) {
  const products = await readAll();
  return products.find((p) => p.id === id) || null;
}

let writeQueue = Promise.resolve();

export function create(data) {
  const task = writeQueue.then(async () => {
    const products = await readAll();
    const product = { id: randomUUID(), ...data };
    products.push(product);
    await writeFile(DATA_FILE, JSON.stringify(products, null, 2), 'utf-8');
    return product;
  });
  writeQueue = task.catch(() => {});
  return task;
}