import * as service from '../services/products.service.js';

export async function list(req, res) {
  res.json(await service.getProducts(res.locals.query));
}

export async function stats(req, res) {
  res.json(await service.getStats());
}

export async function getOne(req, res) {
  res.json(await service.getProduct(Number(req.params.id)));
}

export async function create(req, res) {
  res.status(201).json(await service.createProduct(req.body));
}

export async function replace(req, res) {
  res.json(await service.replaceProduct(Number(req.params.id), req.body));
}

export async function update(req, res) {
  res.json(await service.patchProduct(Number(req.params.id), req.body));
}

export async function remove(req, res) {
  await service.deleteProduct(Number(req.params.id));
  res.status(204).end();
}