-- Konbini Campus · Assignment 7 · everyday catalogue questions
-- Read-only except Q8, which updates exactly ONE row selected by a targeted WHERE clause.

-- Q1. All shelves and all products
SELECT id, name, kanji FROM public.category ORDER BY id;
SELECT id, name, category_id, quantity, price FROM public.products ORDER BY id;

-- Q2. Products on one selected shelf (resolved by name, not a hard-coded id)
SELECT p.id, p.name, p.quantity, p.price
FROM public.products AS p
WHERE p.category_id = (SELECT id FROM public.category WHERE name = 'Study Gear')
ORDER BY p.id;

-- Q3. Case-insensitive partial name search
SELECT id, name, price FROM public.products WHERE name ILIKE '%MATCHA%';
SELECT id, name, price FROM public.products WHERE name ILIKE '%note%';

-- Q4. Cheap snacks run: everything under ₹100
SELECT name, price FROM public.products WHERE price < 100 ORDER BY price;

-- Q5. Every product sorted by ascending price
SELECT name, price FROM public.products ORDER BY price ASC, name;

-- Q6. JOIN products to their shelf names
SELECT c.kanji, c.name AS shelf, p.name AS product, p.price
FROM public.products AS p
JOIN public.category AS c ON c.id = p.category_id
ORDER BY c.id, p.price;

-- Q7. Products per shelf, INCLUDING shelves with zero products (LEFT JOIN + COUNT(p.id))
SELECT c.name AS shelf, COUNT(p.id) AS total_products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q8. Targeted update: Matcha Latte Can gets its sakura-season can art.
--     The WHERE clause names one product on one shelf; RETURNING shows the single changed row.
UPDATE public.products
SET image = 'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/p-matcha-sakura.png'
WHERE name = 'Matcha Latte Can'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Bottles & Drinks')
RETURNING id, name, image;

-- Q8 verify: only that row uses the new image
SELECT id, name, image FROM public.products WHERE image LIKE '%p-matcha-sakura.png';

-- Q9. Bonus: ON DELETE RESTRICT protects a shelf that still has products (expected: rejected)
DO $$
BEGIN
  DELETE FROM public.category WHERE name = 'Study Gear';
  RAISE EXCEPTION 'FAIL shelf with products was deleted';
EXCEPTION WHEN foreign_key_violation THEN
  RAISE NOTICE 'PASS shelf with products cannot be deleted';
END $$;
