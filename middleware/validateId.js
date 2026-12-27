import { HttpError } from '../utils/httpError.js';

export function validateId(req, res, next, value) {
  const id = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    throw new HttpError(400, 'Validation failed', [
      { field: 'id', message: 'id must be a positive integer' },
    ]);
  }
  next();
}