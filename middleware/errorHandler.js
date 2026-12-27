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
  } else if (err.code === '23505') {
    // нарушено UNIQUE (например, такой name + brand уже есть)
    status = 409;
    message = 'A product with the same name and brand already exists';
  } else if (err.code === '23503') {
    // нарушен FOREIGN KEY (категории с таким categoryId нет)
    status = 400;
    message = 'Validation failed';
    details = [{ field: 'categoryId', message: 'Selected category does not exist' }];
  } else {
    // неожиданная ошибка (в том числе база недоступна): подробности только в терминал
    console.error(`[${req.id}] Unexpected error:`, err);
  }

  const body = details
    ? { error: message, details, requestId: req.id }
    : { error: STATUS_CODES[status], message, requestId: req.id };

  res.status(status).json(body);
}