import { HttpError } from '../utils/httpError.js';

export const methodNotAllowed = (allowed) => (req, res, next) => {
  res.set('Allow', allowed.join(', '));
  next(new HttpError(405, `Method ${req.method} is not allowed on ${req.originalUrl}`));
};