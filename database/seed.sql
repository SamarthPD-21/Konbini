-- Konbini Campus · Assignment 7 · seed the campus catalogue
-- Safe to run more than once: categories use ON CONFLICT (name), products skip rows that already exist.
-- Images are the project's own illustrations, served over HTTPS from the public GitHub repo:
--   https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/<file>.png

-- 1. Shelves (batch insert). Festival Corner intentionally has no products (valid empty shelf).
INSERT INTO public.category (name, image, kanji)
VALUES
  ('Bento & Snacks',   'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-bento.png',      '弁当'),
  ('Stationery Shelf', 'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-stationery.png', '文具'),
  ('Study Gear',       'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-study.png',      '勉強'),
  ('Bottles & Drinks', 'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-drinks.png',     '飲物'),
  ('Dorm Essentials',  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-dorm.png',       '寮'),
  ('Festival Corner',  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-festival.png',   '祭り')
ON CONFLICT (name) DO NOTHING;

-- 2. Products. category_id is resolved from the shelf NAME, never assumed to be 1, 2, 3...
INSERT INTO public.products (name, category_id, quantity, price, image, stock)
SELECT v.name, c.id, v.quantity, v.price, v.image, v.stock
FROM (VALUES
  ('Bento & Snacks',   'Tuna Mayo Onigiri Trio',      '3 pcs',          120,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-onigiri.png',     40),
  ('Bento & Snacks',   'Chicken Katsu Bento Box',     '1 box · 450 g',  220,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-katsu-bento.png', 15),
  ('Bento & Snacks',   'Fresh Melon Pan',             '2 buns',          90,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-melon-pan.png',   25),
  ('Bento & Snacks',   'Soy Glazed Senbei Crackers',  '150 g',           80,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-senbei.png',      30),
  ('Stationery Shelf', 'Sumi Black Gel Pen Set',      'Pack of 5',      150,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-gel-pens.png',    50),
  ('Stationery Shelf', 'B5 Grid Notebook',            '120 pages',      110,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-notebook.png',    60),
  ('Stationery Shelf', 'Sakura Sticky Notes',         '4 pads',          70,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-sticky.png',      45),
  ('Stationery Shelf', 'Exam-Ready Geometry Box',     '9-piece set',    160,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-geometry.png',    20),
  ('Study Gear',       'Library-Quiet Earbuds',       '1 pair',        1499,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-earbuds.png',     10),
  ('Study Gear',       'Scientific Calculator',       '1 unit',         899,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-calculator.png',  12),
  ('Study Gear',       'Lantern Glow Desk Lamp',      '1 unit · USB',   650,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-lamp.png',         8),
  ('Bottles & Drinks', 'Matcha Latte Can',            '250 ml',          95,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-matcha.png',      48),
  ('Bottles & Drinks', 'Ramune Marble Soda',          '200 ml',         120,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-ramune.png',      36),
  ('Bottles & Drinks', 'Insulated Steel Bottle',      '750 ml',         599,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-bottle.png',      14),
  ('Bottles & Drinks', 'Brown Sugar Boba Tea',        '350 ml',         149,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-boba.png',        22),
  ('Dorm Essentials',  'Futon Memory Pillow',         '1 pc',           499,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-pillow.png',       9),
  ('Dorm Essentials',  'Bamboo Toothbrush Kit',       'Brush + paste',  129,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-toothbrush.png',  33),
  ('Dorm Essentials',  'Hostel Laundry Pods',         '20 pods',        249,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-laundry.png',     27),
  ('Dorm Essentials',  'Uwabaki Room Slippers',       '1 pair · UK 8',  199,  'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-slippers.png',    16)
) AS v (category_name, name, quantity, price, image, stock)
JOIN public.category AS c ON c.name = v.category_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.products AS p WHERE p.name = v.name AND p.category_id = c.id
);

-- 3. Verify: expect 6 shelves and 19 products (4, 4, 3, 4, 4, 0).
SELECT COUNT(*) AS categories FROM public.category;
SELECT COUNT(*) AS products FROM public.products;
