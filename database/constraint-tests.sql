-- Konbini Campus · Assignment 6 · controlled constraint tests
-- Each block attempts an invalid write, expects PostgreSQL to reject it, and reports the result.
-- Nothing is left behind: rejected statements never commit, and the one valid row is deleted.

-- 1. A new row receives a generated id.
DO $$
DECLARE new_id bigint;
BEGIN
  INSERT INTO public.category (name, image) VALUES ('__test shelf__', 'https://example.com/x.png')
  RETURNING id INTO new_id;
  RAISE NOTICE 'PASS generated id: %', new_id;
  DELETE FROM public.category WHERE id = new_id;
END $$;

-- 2. NOT NULL: a category without an image is rejected.
DO $$
BEGIN
  INSERT INTO public.category (name, image) VALUES ('__no image__', NULL);
  RAISE EXCEPTION 'FAIL null image was accepted';
EXCEPTION WHEN not_null_violation THEN
  RAISE NOTICE 'PASS null image rejected (%)', SQLERRM;
END $$;

-- 3. CHECK: a negative price is rejected (uses a temporary shelf so it works on an empty table).
DO $$
DECLARE shelf_id bigint;
BEGIN
  INSERT INTO public.category (name, image) VALUES ('__price test__', 'https://example.com/x.png')
  RETURNING id INTO shelf_id;
  BEGIN
    INSERT INTO public.products (name, category_id, quantity, price, image)
    VALUES ('__negative__', shelf_id, '1 pc', -5, 'https://example.com/x.png');
    RAISE EXCEPTION 'FAIL negative price was accepted';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'PASS negative price rejected (%)', SQLERRM;
  END;
  DELETE FROM public.category WHERE id = shelf_id;
END $$;

-- 4. FOREIGN KEY: a product pointing at a category that does not exist is rejected.
DO $$
BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image)
  VALUES ('__orphan__', 999999, '1 pc', 10, 'https://example.com/x.png');
  RAISE EXCEPTION 'FAIL orphan product was accepted';
EXCEPTION WHEN foreign_key_violation THEN
  RAISE NOTICE 'PASS invalid category reference rejected (%)', SQLERRM;
END $$;

-- 5. UNIQUE: two shelves cannot share a name.
DO $$
BEGIN
  INSERT INTO public.category (name, image) VALUES ('__dup__', 'https://example.com/x.png'), ('__dup__', 'https://example.com/y.png');
  RAISE EXCEPTION 'FAIL duplicate name was accepted';
EXCEPTION WHEN unique_violation THEN
  RAISE NOTICE 'PASS duplicate category name rejected (%)', SQLERRM;
END $$;
