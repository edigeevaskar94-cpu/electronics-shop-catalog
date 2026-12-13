export const CATEGORIES = [
  'Smartphones', 'Laptops', 'Headphones', 'Tablets', 'Monitors', 'Accessories'
];

export function validateProduct(body) {
  const errors = [];

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object'], value: null };
  }

  const { name, brand, category, price, inStock, releaseDate, specs } = body;

  if (typeof name !== 'string' || name.trim() === '') {
    errors.push('"name" is required and must be a non-empty string');
  }
  if (typeof brand !== 'string' || brand.trim() === '') {
    errors.push('"brand" is required and must be a non-empty string');
  }
  if (typeof category !== 'string' || !CATEGORIES.includes(category)) {
    errors.push(`"category" is required and must be one of: ${CATEGORIES.join(', ')}`);
  }
  if (typeof price !== 'number' || !Number.isFinite(price)) {
    errors.push('"price" is required and must be a number');
  } else if (price < 0) {
    errors.push('"price" cannot be negative');
  }
  if (typeof inStock !== 'boolean') {
    errors.push('"inStock" is required and must be true or false');
  }
  if (typeof releaseDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(releaseDate) || Number.isNaN(Date.parse(releaseDate))) {
    errors.push('"releaseDate" is required and must be a valid date in YYYY-MM-DD format');
  }
  if (specs !== undefined && (!Array.isArray(specs) || !specs.every((s) => typeof s === 'string'))) {
    errors.push('"specs" must be an array of strings');
  }

  if (errors.length > 0) return { errors, value: null };

  return {
    errors,
    value: {
      name: name.trim(),
      brand: brand.trim(),
      category,
      price,
      inStock,
      releaseDate,
      specs: specs ? specs.map((s) => s.trim()).filter(Boolean) : []
    }
  };
}