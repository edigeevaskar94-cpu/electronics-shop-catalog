import 'dotenv/config';
import { HttpError } from '../utils/httpError.js';

export async function getRate(currency) {
  if (currency === 'USD') {
    return { base: 'USD', currency, rate: 1, date: new Date().toISOString().slice(0, 10) };
  }
  if (!['EUR', 'KZT'].includes(currency)) {
    throw new HttpError(404, 'Unsupported currency');
  }

  // Accept the original Frankfurter /v1 setting as well as /v2.
  const root = process.env.EXTERNAL_API_URL?.replace(/\/+$/, '').replace(/\/v[12]$/, '');
  if (!root) throw new HttpError(502, 'Exchange rate service is not configured');

  let response;
  try {
    response = await fetch(`${root}/v2/rate/USD/${currency}`, {
      signal: AbortSignal.timeout(8000)
    });
  } catch {
    throw new HttpError(502, 'External API is unavailable');
  }
  if ([404, 422].includes(response.status)) {
    throw new HttpError(404, 'No exchange rate found');
  }
  if (!response.ok) throw new HttpError(502, 'External API returned an error');
  const data = await response.json().catch(() => null);
  if (data?.base !== 'USD' || data.quote !== currency ||
      !Number.isFinite(data.rate) || data.rate <= 0 || !data.date) {
    throw new HttpError(502, 'Invalid exchange rate response');
  }
  return { base: data.base, currency, rate: data.rate, date: data.date };
}
