import * as repo from '../repositories/products.repository.js';
import * as categoriesRepo from '../repositories/categories.repository.js';
import { HttpError } from '../utils/httpError.js';

const notFound = (id) => new HttpError(404, `Product with ID ${id} does not exist`);

export async function getProducts({ category, search, sort, order, page, limit }) {
  // фильтр и поиск выполняет PostgreSQL (WHERE)
  const items = await repo.findAll({ category, search });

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

export function createProduct(data) {
  return repo.insert({ specs: [], ...data });
}

export async function replaceProduct(id, data) {
  const product = await repo.update(id, { specs: [], ...data });
  if (!product) throw notFound(id);
  return product;
}

export async function patchProduct(id, data) {
  const existing = await getProduct(id);
  const product = await repo.update(id, { ...existing, ...data });
  if (!product) throw notFound(id);
  return product;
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

export function getCategories() {
  return categoriesRepo.findAll();
}