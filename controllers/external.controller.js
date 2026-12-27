import { HttpError } from '../utils/httpError.js';
import * as service from '../services/external.service.js';

export async function rate(req, res) {
  const query = req.query.query;
  if (typeof query !== 'string' || !/^[A-Za-z]{3}$/.test(query.trim())) {
    throw new HttpError(400, 'Validation failed', [
      { field: 'query', message: 'query is required and must be a 3-letter currency code, e.g. EUR' },
    ]);
  }
  res.json(await service.getRate(query.trim().toUpperCase()));
}