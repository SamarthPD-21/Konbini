# A8 · Data API test evidence

Requests sent with **only the publishable key** in the `apikey` header (the same requests as
`database/postman/Konbini.postman_collection.json`). Project URL and key are redacted as
`{{SUPABASE_URL}}` / `{{SUPABASE_PUBLISHABLE_KEY}}`. Responses are trimmed for length.

Before `permissions.sql` (RLS on, no policies): `GET /category` → `200 []`, so RLS hides every row.

```text
### GET /category?select=id,name,kanji&order=id
HTTP 200
[{"id": 6, "name": "Bento & Snacks", "kanji": "弁当"}, {"id": 7, "name": "Stationery Shelf", "kanji": "文具"}, {"id": 8, "name": "Study Gear", "kanji": "勉強"}, {"id": 9, "name": "Bottles & Drinks", "kanji": "飲物"}, {"id": 10, "name": "Dorm Essentials", "kanji": "寮"}, {"id": 11, "name": "Festival Corner", "kanji": "祭り"}]

### GET /products?select=id,name,price&order=id&limit=3
HTTP 200
[{"id": 3, "name": "Soy Glazed Senbei Crackers", "price": 80.0}, {"id": 4, "name": "Fresh Melon Pan", "price": 90.0}, {"id": 5, "name": "Chicken Katsu Bento Box", "price": 220.0}]

### GET /products?select=id,name,price&category_id=eq.8&order=price.asc
HTTP 200
[{"id": 11, "name": "Lantern Glow Desk Lamp", "price": 650.0}, {"id": 12, "name": "Scientific Calculator", "price": 899.0}, {"id": 13, "name": "Library-Quiet Earbuds", "price": 1499.0}]

### GET /products?select=name,price&price=lt.100&order=price.asc
HTTP 200
[{"name": "Sakura Sticky Notes", "price": 70.0}, {"name": "Soy Glazed Senbei Crackers", "price": 80.0}, {"name": "Fresh Melon Pan", "price": 90.0}, {"name": "Matcha Latte Can", "price": 95.0}]

--- guest write attempt: no-op PATCH (price set to its current value 120)
### PATCH /products?id=eq.16
HTTP 401
{"code": "42501", "details": null, "hint": "Grant the required privileges to the current role with: GRANT UPDATE ON public.products TO anon;", "message": "permission denied for table products"}

--- verify unchanged (admin view)
 16 | Ramune Marble Soda | 120.00

--- guest insert attempt
### POST /products
HTTP 401
{"code": "42501", "details": null, "hint": "Grant the required privileges to the current role with: GRANT INSERT ON public.products TO anon;", "message": "permission denied for table products"}

--- is_available demo: hide Ramune, count visible drinks, restore
### GET /products?select=id,name&category_id=eq.9&order=id
HTTP 200
[{"id": 14, "name": "Brown Sugar Boba Tea"}, {"id": 15, "name": "Insulated Steel Bottle"}, {"id": 17, "name": "Matcha Latte Can"}]

### GET /products?select=id,name&category_id=eq.9&order=id
HTTP 200
[{"id": 14, "name": "Brown Sugar Boba Tea"}, {"id": 15, "name": "Insulated Steel Bottle"}, {"id": 16, "name": "Ramune Marble Soda"}, {"id": 17, "name": "Matcha Latte Can"}]

```

The `is_available` demo above shows Ramune Marble Soda (id 16) hidden from the public read while `is_available = false`,
then visible again after it was restored to `true`.
