import { pool } from '../config/db.js';

// Общая часть запроса. Алиасы возвращают те же имена полей, что были в JSON:
// numeric превращаем в число, дату в строку YYYY-MM-DD
const SELECT_PRODUCT = `
  SELECT p.id,
         p.name,
         p.brand,
         p.category_id AS "categoryId",
         c.name AS category,
         p.price::float8 AS price,
         p.in_stock AS "inStock",
         to_char(p.release_date, 'YYYY-MM-DD') AS "releaseDate",
         p.specs
  FROM products p
  JOIN categories c ON c.id = p.category_id`;

// % и _ в поиске должны быть обычными символами, а не шаблоном
const escapeLike = (s) => s.replace(/[\\%_]/g, '\\$&');

export async function findAll({ category, search } = {}) {
  const where = [];
  const params = [];

  if (category) {
    params.push(category);
    where.push(`LOWER(c.name) = LOWER($${params.length})`);
  }
  if (search) {
    params.push(`%${escapeLike(search)}%`);
    where.push(`(p.name ILIKE $${params.length} OR p.brand ILIKE $${params.length})`);
  }

  const sql = `${SELECT_PRODUCT}
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY p.id`;

  const { rows } = await pool.query(sql, params);
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(`${SELECT_PRODUCT} WHERE p.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function insert(p) {
  const { rows } = await pool.query(
    `INSERT INTO products (name, brand, category_id, price, in_stock, release_date, specs)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [p.name, p.brand, p.categoryId, p.price, p.inStock, p.releaseDate, p.specs]
  );
  return findById(rows[0].id);
}

export async function update(id, p) {
  const { rowCount } = await pool.query(
    `UPDATE products
     SET name = $2, brand = $3, category_id = $4, price = $5,
         in_stock = $6, release_date = $7, specs = $8
     WHERE id = $1`,
    [id, p.name, p.brand, p.categoryId, p.price, p.inStock, p.releaseDate, p.specs]
  );
  return rowCount === 0 ? null : findById(id);
}

export async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM products WHERE id = $1', [id]);
  return rowCount > 0;
} 