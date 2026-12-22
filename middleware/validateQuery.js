import { HttpError } from '../utils/httpError.js';
import { CATEGORIES, SORT_FIELDS } from '../utils/constants.js';

export function validateQuery(req, res, next) {
  const q = req.query;
  const details = [];
  const bad = (field, message) => details.push({ field, message });

  for (const key of ['category', 'search', 'sort', 'order', 'page', 'limit']) {
    if (q[key] !== undefined && typeof q[key] !== 'string') bad(key, `${key} must be a single value`);
  }
  if (details.length) throw new HttpError(400, 'Validation failed', details);

  const category = q.category
    ? CATEGORIES.find((c) => c.toLowerCase() === q.category.toLowerCase())
    : undefined;
  if (q.category && !category) bad('category', `category must be one of: ${CATEGORIES.join(', ')}`);

  const sort = q.sort ?? 'name';
  if (!SORT_FIELDS.includes(sort)) bad('sort', `sort must be one of: ${SORT_FIELDS.join(', ')}`);

  const order = (q.order ?? 'asc').toLowerCase();
  if (!['asc', 'desc'].includes(order)) bad('order', 'order must be asc or desc');

  const page = Number(q.page ?? 1);
  if (!Number.isInteger(page) || page < 1) bad('page', 'page must be an integer >= 1');

  const limit = Number(q.limit ?? 10);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) bad('limit', 'limit must be an integer from 1 to 100');

  if (details.length) throw new HttpError(400, 'Validation failed', details);

  // в Express 5 req.query нельзя перезаписать, поэтому кладём в res.locals
  res.locals.query = { category, search: (q.search ?? '').trim().toLowerCase(), sort, order, page, limit };
  next();
}