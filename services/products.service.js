import { randomUUID } from 'node:crypto';
import * as repo from '../repositories/products.repository.js';
import { HttpError } from '../utils/httpError.js';

const notFound = (id) => new HttpError(404, `Product with ID ${id} does not exist`);

// бизнес-правило (409): нельзя иметь два товара с одинаковыми name + brand
async function assertUnique(product, ignoreId) {
  const items = await repo.findAll();
  const duplicate = items.some(
    (p) =>
      p.id !== ignoreId &&
      p.name.toLowerCase() === product.name.toLowerCase() &&
      p.brand.toLowerCase() === product.brand.toLowerCase()
  );
  if (duplicate) {
    throw new HttpError(409, `Product "${product.name}" by ${product.brand} already exists`);
  }
}

export async function getProducts({ category, search, sort, order, page, limit }) {
  let items = await repo.findAll();

  if (category) items = items.filter((p) => p.category === category);
  if (search) {
    items = items.filter(
      (p) => p.name.toLowerCase().includes(search) || p.brand.toLowerCase().includes(search)
    );
  }

  const compare = (a, b) =>
    typeof a[sort] === 'string' ? a[sort].localeCompare(b[sort]) : a[sort] - b[sort];
  items.sort((a, b) => (order === 'desc' ? -compare(a, b) : compare(a, b)));

  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / limit);
  const data = items.slice((page - 1) * limit, page * limit);

  return { data, pagination: { page, limit, totalItems, totalPages } };
}

export async function getProduct(id) {
  const product = await repo.findById(id);
  if (!product) throw notFound(id);
  return product;
}

export async function createProduct(data) {
  const product = { id: randomUUID(), specs: [], ...data };
  await assertUnique(product);
  return repo.insert(product);
}

export async function replaceProduct(id, data) {
  await getProduct(id); // 404, если записи нет
  const product = { id, specs: [], ...data };
  await assertUnique(product, id);
  return repo.update(id, product);
}

export async function patchProduct(id, data) {
  const existing = await getProduct(id);
  const product = { ...existing, ...data, id }; // id изменить нельзя
  await assertUnique(product, id);
  return repo.update(id, product);
}

export async function deleteProduct(id) {
  const removed = await repo.remove(id);
  if (!removed) throw notFound(id);
}

export async function getStats() {
  const items = await repo.findAll();
  const total = items.length;
  const inStock = items.filter((p) => p.inStock).length;
  const averagePrice = total
    ? Math.round((items.reduce((sum, p) => sum + p.price, 0) / total) * 100) / 100
    : 0;
  const byCategory = {};
  for (const p of items) byCategory[p.category] = (byCategory[p.category] ?? 0) + 1;
  return { total, inStock, outOfStock: total - inStock, averagePrice, byCategory };
}