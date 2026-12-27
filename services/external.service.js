import 'dotenv/config';
import { HttpError } from '../utils/httpError.js';

const BASE_CURRENCY = 'USD';

export async function getRate(currency) {
  const url = `${process.env.EXTERNAL_API_URL}/latest?base=${BASE_CURRENCY}&symbols=${encodeURIComponent(currency)}`;

  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  } catch (err) {
    console.error('External API request failed:', err.message); // детали только в терминал
    throw new HttpError(502, 'External API is unavailable');
  }

  if (res.status === 404 || res.status === 422) {
    throw new HttpError(404, `No exchange rate found for "${currency}"`);
  }
  if (!res.ok) {
    console.error('External API returned status', res.status);
    throw new HttpError(502, 'External API returned an error');
  }

  const data = await res.json();
  const rate = data.rates?.[currency];
  if (rate === undefined) {
    throw new HttpError(404, `No exchange rate found for "${currency}"`);
  }

  // из всего ответа берём только нужные поля
  return { base: data.base, currency, rate, date: data.date };
}