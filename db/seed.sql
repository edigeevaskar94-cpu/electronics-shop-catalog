-- Categories
INSERT INTO categories (name) VALUES
  ('Smartphones'),
  ('Laptops'),
  ('Headphones'),
  ('Tablets'),
  ('Monitors'),
  ('Accessories');

-- Products
INSERT INTO products (name, brand, category_id, price, in_stock, release_date, specs) VALUES
  ('iPhone 15 Pro', 'Apple', (SELECT id FROM categories WHERE name = 'Smartphones'), 999, true, '2023-09-22', ARRAY['6.1" OLED', 'A17 Pro', '128 GB', 'Titanium frame']::TEXT[]),
  ('MacBook Air 13 M3', 'Apple', (SELECT id FROM categories WHERE name = 'Laptops'), 1099, true, '2024-03-08', ARRAY['13.6" Liquid Retina', 'Apple M3', '8 GB RAM', '256 GB SSD']::TEXT[]),
  ('ThinkPad X1 Carbon Gen 11', 'Lenovo', (SELECT id FROM categories WHERE name = 'Laptops'), 1549.5, false, '2023-04-12', ARRAY['14" 2.8K OLED', 'Intel Core i7-1355U', '16 GB RAM', '512 GB SSD']::TEXT[]),
  ('WH-1000XM5', 'Sony', (SELECT id FROM categories WHERE name = 'Headphones'), 349.99, true, '2022-05-20', ARRAY['Active noise cancelling', '30 h battery', 'Bluetooth 5.2']::TEXT[]),
  ('AirPods Pro 2', 'Appoool', (SELECT id FROM categories WHERE name = 'Headphones'), 249, true, '2022-09-23', ARRAY['Active noise cancelling', 'USB-C case', 'H2 chip']::TEXT[]),
  ('iPad Air 11 M2', 'Apple', (SELECT id FROM categories WHERE name = 'Tablets'), 599, true, '2024-05-15', ARRAY['11" Liquid Retina', 'Apple M2', '128 GB', 'Apple Pencil Pro support']::TEXT[]),
  ('Galaxy Tab S9', 'Samsung', (SELECT id FROM categories WHERE name = 'Tablets'), 799.99, false, '2023-08-11', ARRAY['11" Dynamic AMOLED 2X', 'Snapdragon 8 Gen 2', '8 GB RAM', 'S Pen included']::TEXT[]),
  ('UltraSharp U2723QE', 'Dell', (SELECT id FROM categories WHERE name = 'Monitors'), 579.99, true, '2022-03-01', ARRAY['27" 4K IPS Black', 'USB-C hub 90W', '60 Hz']::TEXT[]),
  ('MX Master 3S', 'Logitech', (SELECT id FROM categories WHERE name = 'Accessories'), 99.99, true, '2022-05-25', ARRAY['Wireless mouse', '8000 DPI', 'Quiet clicks', 'USB-C charging']::TEXT[]),
  ('Pixel 8 Pro', 'Google', (SELECT id FROM categories WHERE name = 'Smartphones'), 999, true, '2023-10-12', ARRAY['6.7" LTPO OLED', 'Tensor G3', '12 GB RAM', '128 GB']::TEXT[]),
  ('Redmi Note 13 Pro', 'Xiaomi', (SELECT id FROM categories WHERE name = 'Smartphones'), 349.99, true, '2024-01-26', ARRAY['6.67" AMOLED', '8 GB RAM', '256 GB', '200 MP camera']::TEXT[]),
  ('ROG Zephyrus G14', 'Asus', (SELECT id FROM categories WHERE name = 'Laptops'), 1599.99, true, '2024-02-20', ARRAY['14" OLED 120 Hz', 'Ryzen 9 8945HS', '32 GB RAM', 'RTX 4060']::TEXT[]),
  ('XPS 13 9340', 'Dell', (SELECT id FROM categories WHERE name = 'Laptops'), 1299, false, '2024-03-14', ARRAY['13.4" FHD+', 'Intel Core Ultra 7', '16 GB RAM', '512 GB SSD']::TEXT[]),
  ('Pad 6', 'Xiaomi', (SELECT id FROM categories WHERE name = 'Tablets'), 379.5, true, '2023-04-18', ARRAY['11" 144 Hz LCD', 'Snapdragon 870', '8 GB RAM', '128 GB']::TEXT[]),
  ('LG UltraGear 27GP950', 'LG', (SELECT id FROM categories WHERE name = 'Monitors'), 649, true, '2021-09-15', ARRAY['27" 4K Nano IPS', '144 Hz', 'HDMI 2.1']::TEXT[]),
  ('Odyssey G5 32', 'Samsung', (SELECT id FROM categories WHERE name = 'Monitors'), 329.99, false, '2022-06-10', ARRAY['32" QHD VA', '165 Hz', '1 ms', 'Curved']::TEXT[]),
  ('K380 Multi-Device Keyboard', 'Logitech', (SELECT id FROM categories WHERE name = 'Accessories'), 39.99, true, '2020-08-27', ARRAY['Bluetooth keyboard', 'Compact layout', 'Pairs with 3 devices']::TEXT[]),
  ('Test Phone 2', 'Test', (SELECT id FROM categories WHERE name = 'Tablets'), 200, false, '2024-02-02', ARRAY[]::TEXT[]),
  ('ZipTab Mini 7', 'Nuvexa', (SELECT id FROM categories WHERE name = 'Tablets'), 129.5, true, '2023-04-10', ARRAY['7" IPS', '4 GB RAM', '64 GB']::TEXT[]),
  ('BoltBook Go 14', 'Kelvora', (SELECT id FROM categories WHERE name = 'Laptops'), 549, true, '2023-09-18', ARRAY['14" FHD', '8 GB RAM', '256 GB SSD']::TEXT[]),
  ('Orbit X5', 'Zentrio', (SELECT id FROM categories WHERE name = 'Smartphones'), 299.99, true, '2024-02-05', ARRAY['6.5" AMOLED', '6 GB RAM', '128 GB']::TEXT[]),
  ('EchoBeat Lite', 'Sonivo', (SELECT id FROM categories WHERE name = 'Headphones'), 39.9, true, '2022-11-20', ARRAY['Bluetooth 5.1', '20 h battery']::TEXT[]),
  ('ViewPro 24Q', 'Pixelon', (SELECT id FROM categories WHERE name = 'Monitors'), 189, false, '2021-08-30', ARRAY['24" QHD', '75 Hz', 'IPS']::TEXT[]),
  ('ClickPad Slim', 'Tarkon', (SELECT id FROM categories WHERE name = 'Accessories'), 24.5, true, '2023-01-12', ARRAY['Wireless', 'Rechargeable', 'Silent keys']::TEXT[]),
  ('Nova S2', 'Lumeria', (SELECT id FROM categories WHERE name = 'Smartphones'), 449, false, '2024-06-14', ARRAY['6.7" OLED', '8 GB RAM', '256 GB', '64 MP camera']::TEXT[]),
  ('PowerCore 20K', 'Voltrix', (SELECT id FROM categories WHERE name = 'Accessories'), 34.99, true, '2022-07-07', ARRAY['20000 mAh', 'USB-C PD 30W', '2 ports']::TEXT[]),
  ('StudioBuds Z', 'Auralis', (SELECT id FROM categories WHERE name = 'Headphones'), 89, true, '2024-03-22', ARRAY['Active noise cancelling', '28 h battery', 'Bluetooth 5.3']::TEXT[]),
  ('SlateTab 10 Pro', 'Brevon', (SELECT id FROM categories WHERE name = 'Tablets'), 259, true, '2023-12-01', ARRAY['10.4" 2K', '6 GB RAM', '128 GB', 'Stylus support']::TEXT[]);
