-- Konbini Campus · Assignment 8 · read-only public catalogue
-- Three separate layers decide what a client key can do:
--   1. Exposure   : Data API settings expose the public schema and these two tables.
--   2. Privileges : GRANT decides WHICH OPERATIONS a role may run (SELECT vs INSERT/UPDATE/DELETE).
--   3. RLS        : policies decide WHICH ROWS a permitted operation can see.
-- Run once after schema.sql. Inspect existing policies first (query at the bottom) instead of adding duplicates.

-- 2. Privileges: strip everything, then give client roles read-only access.
REVOKE ALL PRIVILEGES ON TABLE public.category, public.products FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.category, public.products TO anon, authenticated;

-- 3. Row Level Security: keep it ON and add SELECT-only policies. No client write policies exist.
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read shelves"
ON public.category
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can read available products"
ON public.products
FOR SELECT
TO anon, authenticated
USING (is_available = true);

-- ---------------------------------------------------------------------------
-- Verify (read-only)

-- RLS must be true on both tables.
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

-- Existing policies (exactly one SELECT policy per table expected).
SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('category', 'products')
ORDER BY tablename;

-- Effective privileges: read = true, every write = false.
SELECT role_name, table_name,
  has_table_privilege(role_name, table_name, 'SELECT') AS can_read,
  has_table_privilege(role_name, table_name, 'INSERT') AS can_insert,
  has_table_privilege(role_name, table_name, 'UPDATE') AS can_update,
  has_table_privilege(role_name, table_name, 'DELETE') AS can_delete
FROM (VALUES ('anon'), ('authenticated')) AS r (role_name)
CROSS JOIN (VALUES ('public.category'), ('public.products')) AS t (table_name)
ORDER BY role_name, table_name;
