DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;

CREATE TABLE categories (
  id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE products (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  brand        VARCHAR(50)  NOT NULL,
  category_id  INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  price        NUMERIC(10,2) NOT NULL CHECK (price > 0),
  in_stock     BOOLEAN NOT NULL DEFAULT TRUE,
  release_date DATE NOT NULL,
  specs        TEXT[] NOT NULL DEFAULT '{}'
);

-- правило "нет двух товаров с одинаковыми name + brand" (регистр не важен), раньше это был 409 в сервисе
CREATE UNIQUE INDEX products_name_brand_uq ON products (LOWER(name), LOWER(brand));