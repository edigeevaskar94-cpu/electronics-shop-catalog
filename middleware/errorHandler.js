import { STATUS_CODES } from 'node:http';
import { HttpError } from '../utils/httpError.js';

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = 500;
  let message = 'Internal server error';
  let details;

  if (err instanceof HttpError) {
    status = err.status;
    message = err.message;
    details = err.details;
  } else if (err.type === 'entity.parse.failed') {
    status = 400; // битый JSON от клиента
    message = 'Request body contains invalid JSON';
  } else {
    console.error(`[${req.id}] Unexpected error:`, err); // детали только в терминал
  }

  const body = details
    ? { error: message, details, requestId: req.id }
    : { error: STATUS_CODES[status], message, requestId: req.id };

  res.status(status).json(body);
}