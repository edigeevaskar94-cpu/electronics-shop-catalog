import * as service from '../services/products.service.js';

export async function list(req, res) {
  res.json(await service.getCategories());
}