# コンビニ・キャンパス · Konbini Campus

> *"Ready for your next class, senpai"*

A Japanese-konbini themed **CampusStore** browsing app built with Expo + React Native + TypeScript.
In Japan a *konbini* is the corner convenience store that sells snacks, stationery and daily needs,
which is exactly what a campus essentials store is. The app is a **browsing interface, not a checkout**.

**Student:** Samarth Deshpande · 24BCS10331

<p>
  <img src="docs/screenshots/a20-home-signed-in.png" width="170" />
  <img src="docs/screenshots/a20-shelf.png" width="170" />
  <img src="docs/screenshots/a20-cart.png" width="170" />
  <img src="docs/screenshots/a20-profile.png" width="170" />
</p>

## Quick start (fresh setup with your own Supabase project)

1. **Create a Supabase project** (a separate *development* project is best). In **Authentication → Sign In / Providers
   → Email**, turn **Confirm email off** for the classroom flow, so signups get a session immediately.
2. **SQL Editor**: run, in order:
   `database/schema.sql` → `database/seed.sql` → `database/permissions.sql`
   (optional: `constraint-tests.sql`, `queries.sql`). This gives you 6 shelves and 19 products, read-only for everyone.
3. **App config**:
   ```bash
   git clone https://github.com/SamarthPD-21/Konbini.git && cd Konbini
   npm install
   cp .env.example .env
   # .env  (git-ignored)
   # EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   # EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...     ← Project Settings → API Keys → publishable key ONLY
   ```
4. **Run**: `npx expo start`, then press `a` (Android), `i` (iOS) or `w` (web), or scan the QR code with Expo Go.
5. **Check**: `npx tsc --noEmit` · `npx expo lint` · `npm test` (unit tests for cart and auth logic).

Never put the database password, a `sb_secret_…` / service-role key or any token in `.env`, code or screenshots. The
app needs only the URL and the publishable key.

## Architecture

```text
Root Stack (src/app/_layout.tsx)
│  CartProvider (one in-memory basket for the whole app; cleared on SIGNED_OUT)
│  AppState → supabase.auth.start/stopAutoRefresh (native)
│  KatanaIntro overlay (plays once)
├── (tabs)  index   Home: live shelves · search preview · 会員 Account → /profile · FloatingCartBar
│           explore Store guide
├── category/[id]   live shelf (category + products in parallel) · ADD/−n+ · FloatingCartBar
├── cart            rows, line totals, remove, clear (confirm) · footer totals
├── signup          create account / sign in (Supabase Auth)
└── profile         guard: getSession → getUser → ready | offline | invalid · Sign out
```

```mermaid
flowchart LR
  Guest((Guest)) --> Home --> Shelf[category/id] --> Cart
  Home -- Account --> P{profile:<br/>session?}
  P -- no --> Signup[signup]
  Signup -- "signUp / signInWithPassword<br/>with session" --> Profile[profile: getUser]
  Signup -- "user but no session" --> Notice[confirm-email notice]
  Profile -- Sign out (local) --> Signup
  Profile -- Back to the store --> Home
```

**State.** The cart is `CartItem[] = { product, count }` in `CartProvider`. `totalItems` and `totalAmount` are derived
with `reduce` and never stored. The session lives only inside the Supabase Auth client (AsyncStorage on native,
localStorage on web); screens ask the SDK and never keep an `isLoggedIn` flag.

**Auth flow.** Signup calls `auth.signUp({ email, password, options.data.full_name })` and sign-in calls
`signInWithPassword`. Only a response **with a session** opens `/profile`. The profile confirms the user with
`getUser()` on every focus. Logout calls `signOut({ scope: 'local' })`, which empties the basket and replaces the route
with `/signup`.

**Database.**

```mermaid
erDiagram
  category ||--o{ products : "has (ON DELETE RESTRICT)"
  category { bigint id PK  text name UK  text image  text kanji }
  products { bigint id PK  text name  bigint category_id FK  text quantity  numeric price  text image  int stock  bool is_available }
```

RLS is on for both tables. `anon` and `authenticated` get **SELECT only**. Policies: every shelf is readable, and only
products with `is_available = true` are readable.

## Folder tree

```text
database/   schema.sql · seed.sql · permissions.sql · queries.sql · constraint-tests.sql · postman/
src/app/    _layout.tsx · (tabs)/index.tsx · (tabs)/explore.tsx · category/[id].tsx · cart.tsx · signup.tsx · profile.tsx
src/components/  CategoryCard · ProductCard · CartRow · FloatingCartBar · KatanaIntro · KatanaSlash · SakuraPetals · app-tabs
src/context/     CartContext.tsx (provider + useCart) · cart-ops.ts (pure basket logic)
src/lib/         auth-form.ts (validation, error text) · profile.ts (display fallbacks)
src/types/       category.ts · product.ts · cart.ts
utils/supabase.ts   single client (URL + publishable key, session persistence)
tests/           cart-ops / auth-form / profile unit tests (npm test)
```

## Final test matrix (observed, A20)

All rows were run against a **local Supabase test project** (Supabase CLI) in **Expo web** at 390×844 and 320×568.
Details and screenshots are in each milestone section below.

| Area | Case | Observed |
|---|---|---|
| Config | `.env` missing | 錯誤 "Supabase is not configured…" on Home / shelves / auth (A9) |
| Catalogue | live shelves, DB edit shows without a rebuild | ✔ (A9, A10) |
| Catalogue | valid empty shelf vs `/category/999` vs `/category/abc` | 空 / 迷子 / 迷子, all distinct (A10, A15) |
| Catalogue | offline / unreachable Supabase | 錯誤 + Try again on Home and shelf (A9, A10, A15) |
| Permissions | anon **and** authenticated: GET category/products | 200 / 200 |
| Permissions | anon **and** authenticated: PATCH / POST / DELETE products | **42501** denied; price unchanged (A20) |
| Basket | 2 shelves, edit in cart: shelf, bar, rows and footer agree | `4 · ₹445.00` → `3 · ₹350.00` (A20) |
| Basket | DB price change mid-session | cart uses the new price (A15 bug fix) |
| Auth | invalid credentials | "Wrong email or password.", no navigation (A17) |
| Auth | signup with no session (confirmation on) | stays on form with a notice; profile not opened (A17) |
| Auth | duplicate taps while pending | 1 request for 5 taps (A17) |
| Auth | offline sign-in / profile | network error / 圏外 Retry, recovers (A17, A18) |
| Session | quit and relaunch | still signed in (A19) |
| Session | revoked server-side | 期限 "Please sign in again", no private data (A18) |
| Logout | basket cleared, Back / deep link can't reveal profile | ✔ (A19) |
| Logout | offline logout | device signed out, honest notice, basket cleared (A19 bug fix) |
| Isolation | Aiko → logout → Yuki | only Yuki's identity, empty basket (A19) |
| Flow | guest browse → basket → sign in (basket kept) → profile → store → logout (basket cleared) | ✔ (A20) |
| UI | 320 px profile rows overlapped | fixed: label keeps its width, value wraps right (A20) |
| Accessibility | unnamed buttons / unlabeled images on Home, odd + even shelf, cart | 0 / 0 (A15) |
| Secrets | `.env`, keys, tokens in tracked files or git history | none; only blank `.env.example` (A20) |
| Checks | `npx tsc --noEmit` · `npx expo lint` · `npm test` | pass · pass · 19/19 |
| Device | Expo Go on a phone / emulator | **not yet run**: this machine has no AVD and too little free RAM for an emulator. Still to do: run on a phone and record the demo |

## Known limitations

- No checkout, orders or payments (by design). The cart is an **estimate**: in-memory, lost on restart, and prices are
  not re-validated by a server.
- AsyncStorage is unencrypted. This classroom session storage is **not** a production security solution.
- A `−` tap doesn't refresh a product's price; only `ADD/+` with a freshly loaded card does.
- If the server can't be reached during logout, this device is signed out but the old refresh token isn't revoked
  remotely; it expires on its own (the user is told).
- Product images load from GitHub raw URLs. When offline, a 品 / kanji tile is shown instead.
- The local Supabase CLI gateway accepts any API key; a hosted project rejects a wrong key with 401.

## 60–90 s demo script

1. (0–10 s) Launch: the katana slices the sign, and live shelves load from Supabase.
2. (10–30 s) Bottles & Drinks: ADD Ramune, + to 2, ADD Matcha. The floating bar shows the total. Then Stationery:
   ADD Notebook.
3. (30–45 s) View Cart: − Matcha, ✕ a row, footer total matches the bar. Clear cart → Cancel.
4. (45–65 s) Account → Sign in (test account) → profile shows that account's name, email and join date. Back to the
   store: basket still there.
5. (65–85 s) Account → Sign out: lands on the form, the bar is gone, Back doesn't reveal the profile. Kill and
   reopen the app to show the guest catalogue still works.

## Milestones

| Tag | What was added |
|---|---|
| `assignment-1` | Static home shell: shop-sign header, OPEN badge row, location row, noren curtain row, search input, ScrollView section |
| `assignment-2` | Controlled search with clear button and preview, `Category` data, reusable `CategoryCard`, `map` grid with `flexWrap`, Alert on tap |
| `assignment-3` | Root Stack + tabs group, dynamic `category/[id]` route, `router.push`, `find`, `?.`/`??` title fallback, not-found screen, Explore guide |
| `assignment-4` | `Product` data (19 items), reusable `ProductCard` with typed `onAdd`, `filter` by `categoryId`, ADD alert |
| `assignment-5` | Two-column `FlatList` (`keyExtractor`, `numColumns`, `columnWrapperStyle`, header and empty components), empty Festival shelf, katana animations, README |
| `assignment-6` | Relational schema (`category`, `products`, FK, CHECK, UNIQUE), RLS on, constraint tests |
| `assignment-7` | Idempotent seed (6 shelves, 19 products) + SQL query exercises |
| `assignment-8` | Read-only Data API: grants + RLS policies, Postman collection, API evidence |
| `assignment-9` | Supabase client from `.env`, live shelves on Home with loading / error / empty states |
| `assignment-10` | Live shelf screen (parallel queries, stale-result guard), local data removed |
| `assignment-11` | `CartProvider` + `useCart`, real ADD |
| `assignment-12` | ADD → `− n +` stepper, `decrementQuantity`, pure cart ops + unit tests |
| `assignment-13` | Derived totals, `FloatingCartBar`, `/cart` route |
| `assignment-14` | Cart screen: rows, line totals, remove, clear with confirmation, empty state |
| `assignment-15` | Stale-price bug fix, regression matrix, cart documentation |
| `assignment-16` | Signup / sign-in form with validation |
| `assignment-17` | Supabase Auth signUp / signInWithPassword, session-only navigation |
| `assignment-18` | Protected profile (getSession → getUser), offline / invalid states |
| `assignment-19` | Session persistence (AsyncStorage), AppState refresh, logout + basket isolation (bug fix) |
| `assignment-20` | Integrated flow, permission re-check for both roles, 320 px fix, final README |

## A1–A5 checkpoint notes (historical)

The catalogue was local (`src/data/*.ts`) and ADD showed an alert until A10/A11. Theme: sumi ink `#1A1614`, washi
`#FBF5EA`, vermilion `#C8302C`, gold `#E3B448`, sakura `#F4B6C2` (`src/constants/konbini.ts`). The katana intro, header
slash and sakura petals use React Native's built-in `Animated` API.

### Viva notes (A1–A5)
- **Text vs raw text:** React Native only renders strings inside `<Text>`; a bare string in a `<View>` throws.
- **Controlled input:** `value={searchQuery}` + `onChangeText={setSearchQuery}`, so state is the single source of truth.
- **find vs filter:** a route id points to *one* category (`find`), but a shelf holds *many* products (`filter`).
- **renderItem / keyExtractor:** `renderItem` receives `{ item, index }`; `keyExtractor` returns the stable `item.id`.
- **FlatList over ScrollView + map:** FlatList only renders what is on screen, which matters as the catalogue grows.

---

# Week 3 · Live catalogue on Supabase

## Milestone 6: Relational schema (`database/schema.sql`)

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCTS : "has many"
    CATEGORY {
        bigint id PK "identity"
        text name "NOT NULL, UNIQUE"
        text image "NOT NULL, https URL"
        text kanji "NOT NULL, default 店"
        timestamptz created_at "default now()"
    }
    PRODUCTS {
        bigint id PK "identity"
        bigint category_id FK "NOT NULL → category.id"
        text name "NOT NULL"
        text quantity "pack size, NOT NULL"
        numeric price "numeric(10,2), CHECK >= 0"
        text image "NOT NULL, https URL"
        integer stock "default 0, CHECK >= 0"
        boolean is_available "default true"
        timestamptz created_at "default now()"
    }
```

**Relationship:** one shelf (`category`) has many `products`; each product belongs to exactly one shelf through
`products.category_id → category.id`. The foreign key is `ON DELETE RESTRICT` (a shelf that still has products
cannot be deleted, so no product is ever orphaned) and `ON UPDATE CASCADE`.

- `price` is `numeric(10,2)`, not text, so it can be sorted, filtered and summed; `₹` is added only in the UI.
- `quantity` is the **pack size** (`'3 pcs'`), which is different from `stock` (units on the shelf).
- RLS is enabled on both tables with **no policies yet**, so client keys can't read or write anything until A8.

**Setup:** Supabase → SQL Editor → run `database/schema.sql` once on a fresh project.

**Controlled constraint tests** (`database/constraint-tests.sql`), observed output:

```text
PASS generated id: 1
PASS null image rejected (null value in column "image" of relation "category" violates not-null constraint)
PASS negative price rejected (new row for relation "products" violates check constraint "products_price_check")
PASS invalid category reference rejected (... violates foreign key constraint "products_category_id_fkey")
PASS duplicate category name rejected (duplicate key value violates unique constraint "category_name_key")
```

The app still uses its local arrays at this milestone.

## Milestone 7: Seed + SQL exercises

**`database/seed.sql`**: 6 shelves and 19 products (4 · 4 · **3** · 4 · 4 · **0**). Study Gear is the odd-count
shelf for grid testing, and Festival Corner is a valid empty shelf.
- `category_id` is resolved with `JOIN category ON c.name = v.category_name`; sequential IDs are never assumed.
  (On the test project the first shelf got id **6**, because the A6 constraint tests had already used ids 1–5.)
- Re-running is safe: shelves use `ON CONFLICT (name) DO NOTHING`, and products skip rows that already exist.
  Running the seed twice still gives 6 / 19.
- Images are this project's own illustrations served over HTTPS from the repo
  (`raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/…`).

**Manual insert demo (Table Editor):** before running the seed, add *Festival Corner* by hand
(Table Editor → category → Insert row → name `Festival Corner`, image `…/cat-festival.png`, kanji `祭り`;
leave `id`/`created_at` empty). The batch seed's `ON CONFLICT` then skips it, so it is not duplicated.

**`database/queries.sql`**: observed results on the seeded data:

| # | Question | Result |
|---|---|---|
| Q1 | All shelves / products | 6 shelves, 19 products |
| Q2 | Products on *Study Gear* | Earbuds ₹1499, Calculator ₹899, Desk Lamp ₹650 |
| Q3 | `ILIKE '%MATCHA%'`, `'%note%'` | Matcha Latte Can; Sakura Sticky Notes, B5 Grid Notebook |
| Q4 | Price < ₹100 (sorted) | Sticky Notes 70 · Senbei 80 · Melon Pan 90 · Matcha 95 |
| Q5 | Sorted by price | 19 rows, ₹70 → ₹1499 |
| Q6 | JOIN to shelf names | 19 rows with kanji + shelf name |
| Q7 | Count per shelf (LEFT JOIN) | 4, 4, 3, 4, 4, **Festival Corner 0** |
| Q8 | Targeted image update | `UPDATE 1`: only *Matcha Latte Can* now uses `p-matcha-sakura.png` |
| Q9 | Delete a shelf that has products | rejected by `ON DELETE RESTRICT` |

## Milestone 8: Secure, read-only Data API (`database/permissions.sql`)

| Layer | What it controls | Konbini setting |
|---|---|---|
| **Exposure** (Data API settings) | whether the REST API can see a table at all | `public` schema exposed; `category`, `products` toggled on |
| **Privileges** (`GRANT`) | which *operations* a role may run | `anon` + `authenticated`: `SELECT` only; all `INSERT/UPDATE/DELETE` revoked |
| **Row policies** (RLS) | which *rows* a permitted operation sees | shelves: `USING (true)`; products: `USING (is_available = true)` |

**Keys:** the app and Postman only ever use the **project URL + publishable key** (`sb_publishable_…`). That key just
identifies the project; requests made with it run as the `anon` role, so the grants and RLS above are the real
security boundary. The **database password** and the **secret/service-role key** bypass those rules, so they must
never ship in a mobile bundle, Postman export or screenshot.

Verified privileges (`has_table_privilege`): `can_read = t`, `can_insert/update/delete = f` for both roles on both tables.

**API tests:** full redacted evidence in [`docs/api-tests.md`](docs/api-tests.md).

| Request (guest key) | Result |
|---|---|
| `GET /category` | 200, 6 shelves |
| `GET /products` | 200, 19 products |
| `GET /products?category_id=eq.<Study Gear id>` | 200, 3 products |
| `GET /products?price=lt.100&order=price.asc` | 200, ₹70, ₹80, ₹90, ₹95 |
| `PATCH /products?id=eq.<id>` `{"price":120}` (no-op) | **401 `42501 permission denied`**; price still 120.00 |
| `POST /products` | **401 `42501 permission denied`** |
| product set `is_available = false` | disappears from `GET`; reappears after restore |

Note: an SQL Editor query runs as a privileged role, so it doesn't prove what the public API can do. That's why
these tests go through the REST API with the guest key.

## Milestone 9: Expo ↔ Supabase, live shelves on Home

**Setup**

```bash
npm install
cp .env.example .env    # then fill in your own project values
# EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
# EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...   (publishable key ONLY)
npx expo start
```

- `utils/supabase.ts` builds the client from `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_KEY`. If either is
  missing the client is `null` and screens show a readable configuration error instead of crashing.
- `.env` is git-ignored (`.env`, `.env.*`, `!.env.example`); only the blank `.env.example` is committed.
- `Category` moved to `src/types/category.ts`; database `bigint` ids are converted with `String(row.id)` for routing.
- Home runs `select('id, name, image, kanji')` inside `useEffect`. It keeps an `active` flag so a response that
  arrives after cleanup is ignored, and shows **loading**, **error (with Try again)**, **empty** and **loaded**
  states. Pull-to-refresh re-runs the same query.

**Checkpoint limitation:** at this milestone only Home is live. The category screen still uses the temporary local
`src/data/*.ts` arrays, with ids aligned to the seeded test project (shelves 6–11). A10 removes them.

**Observed tests (local Supabase test project):**

| Case | Result |
|---|---|
| Home on launch | 6 shelves from the database ([screenshot](docs/screenshots/a9-home-live.png)) |
| Rename a shelf in the DB, reopen Home | new name shown, no source edit ([screenshot](docs/screenshots/a9-db-edit.png)) |
| Controlled empty response (read policy temporarily removed) | 空 "No shelves yet" ([screenshot](docs/screenshots/a9-empty.png)) |
| `.env` missing | 錯誤 "Supabase is not configured…" ([screenshot](docs/screenshots/a9-missing-config.png)) |
| Unreachable Supabase URL | 錯誤 "Network request failed…" + Try again ([screenshot](docs/screenshots/a9-network-error.png)) |
| Tap Study Gear | `/category/8` opens with its 3 products |
| Search preview, ✕ clear, tabs | unchanged |

## Milestone 10: Live product catalogue

**Architecture**

```text
Expo app (publishable key, role anon)
  ├─ Home (tabs)/index.tsx ── select id,name,image,kanji from category ──┐
  └─ category/[id].tsx ── Promise.all ─┬─ category .eq('id', id).maybeSingle() ──┤──▶ Supabase Data API
                                        └─ products .eq('category_id', id)     ──┘     (GRANT SELECT + RLS)
                                                                                         └─ PostgreSQL
```

- `Product` lives in `src/types/product.ts` (`category_id`, numeric `price`); `categoryId` is gone everywhere.
- Both queries are filtered **on the server** (`eq`), and `maybeSingle()` returns `null` instead of an error for an
  unknown shelf.
- `useEffect` depends on `[id, validId, reloadKey]`, so changing shelves refetches. Each result is tagged with the
  request it answers (`id#attempt`), so an older response can never paint over a newer shelf.
- Ids are normalised with `String(row.id)` and prices with `Number(row.price)`. Non-numeric ids (`/category/abc`)
  skip the request and go straight to "not found".
- Five distinct states: **loading** · **request error + Try again** · **迷子 not found** · **空 valid empty shelf** ·
  **two-column FlatList**.
- Odd counts get a layout-only `spacer` cell in the **UI list**; the header count uses the real product count.
- `src/data/categories.ts`, `products.ts` and `artwork.ts` are **deleted**. All shelves and products now come from
  Supabase. ADD is still only a product-specific alert.

**Security model:** the app ships only the project URL + publishable key and runs as `anon`, which has `SELECT` on
the two catalogue tables and no write privilege. RLS shows every shelf and only `is_available` products.

**Observed tests (local Supabase test project):**

| Case | Result |
|---|---|
| Study Gear (3 products, odd) | 3 cards, last one half-width, header "3 items" ([screenshot](docs/screenshots/a10-odd-shelf.png)) |
| Festival Corner (valid, 0 products) | 空 empty-shelf message ([screenshot](docs/screenshots/a10-empty-shelf.png)) |
| `/category/999` and `/category/abc` | 迷子 "Category not found", no crash ([screenshot](docs/screenshots/a10-not-found.png)) |
| Insert a product + change a price in the DB, reopen shelf | new product and ₹799 shown, no source edit ([screenshot](docs/screenshots/a10-live-update.png)) |
| Home → Study Gear → Back → Bottles & Drinks | correct shelf each time, no stale products |
| Supabase unreachable | 錯誤 "Couldn't load this shelf" + Try again ([screenshot](docs/screenshots/a10-network-error.png)) |
| `npx tsc --noEmit`, `npx expo lint` | pass |

**Known limitations**
- Images load from `raw.githubusercontent.com`. Offline or blocked networks show the kanji / 品 fallback tile instead.
- The local Supabase CLI gateway accepts any `apikey`; a hosted project rejects an invalid key with 401.

---

# Week 4 · Cart and shared state

## Milestone 11: Shared cart foundation

- `src/types/cart.ts`: `CartItem { product: Product; count: number }`. `count` is how many the shopper picked, while
  `product.quantity` is the pack size (`'3 pcs'`). They are different things.
- `src/context/CartContext.tsx`: typed context, `CartProvider`, and a `useCart()` hook that throws a clear error if
  used outside the provider.
- The provider wraps the **root Stack once** (`src/app/_layout.tsx`). A provider inside a screen would reset on
  every navigation.
- `addToCart` uses a **functional update**: `find` checks whether the row exists, `map` returns a new array with
  `count + 1`, otherwise a new row is appended. The old state is never mutated. Identity is `product.id`, never the name.
- ADD on every product card now calls `addToCart`. A temporary `カート N` badge in the shelf header shows the shared
  total for testing.

| Case (observed in Expo web) | Result |
|---|---|
| ADD B5 Grid Notebook twice | badge `カート 2` (one row, count 2) |
| Back → Bottles & Drinks | badge still 2 |
| ADD Ramune | badge 3 |
| Back → Stationery again | badge still 3 |
| Fresh launch | empty basket, no context error on any shelf |
| Same name, different id | verified in A14 once rows are visible |

## Milestone 12: ADD becomes a quantity selector

- `ProductCard` reads `getProductCount(product.id)` from the context. At **0** it renders `ADD`, otherwise
  `− count +`. There is no second local count state in the card, so it can't drift from the basket.
- `decrementQuantity(id)`: `map` subtracts one, then `filter(count > 0)` drops a row that hits zero.
  An unknown id matches nothing, so the basket comes back unchanged.
- The basket logic lives in pure functions (`src/context/cart-ops.ts`) that the provider calls inside **functional**
  `setCartItems(prev => …)` updates, so rapid taps always build on the latest basket.
- Buttons have labels such as *"Increase Ramune Marble Soda quantity"* plus `hitSlop` for small cards.

**Unit tests**: `npm test` (Node's built-in runner, `tests/cart-ops.test.ts`):

```text
✔ adding the same product twice keeps ONE row with count 2
✔ same display name but different id gives two independent rows
✔ ADD → 1 → + → 2 → − → 1 → − → removed
✔ decrementing an unknown id is a no-op for other rows
✔ operations never mutate the previous basket
ℹ pass 5  ℹ fail 0
```

| UI case (observed in Expo web) | Result |
|---|---|
| ADD → + → − → − on Ramune | `ADD` → `1` → `2` → `1` → `ADD` ([screenshot](docs/screenshots/a12-stepper.png)) |
| ADD, then 5 taps on + in the same tick | count **6**, badge 6 ([screenshot](docs/screenshots/a12-rapid-taps.png)) |
| Back → reopen Bottles & Drinks | stepper still shows 6 |

## Milestone 13: Floating cart summary

- `totalsOf(items)` (`src/context/cart-ops.ts`) runs one `reduce` for **totalItems = Σ count** and
  **totalAmount = Σ price × count**. The provider calls it on every render. There is **no** second `useState`
  for totals: a stored total would have to be updated by hand in every action and could disagree with the rows.
- `FloatingCartBar` reads only `useCart()`. It shows `N items`, the amount via `formatRupees` (`₹335.00`) and
  **View Cart ›**, returns `null` when the basket is empty, and `router.push('/cart')`s.
- The same component is mounted on **Home** (lifted above the floating web tab bar) and on **category** screens (above
  the safe-area inset). While it is visible each screen adds `FLOATING_BAR_SPACE` to its bottom padding, so the last
  card / notice stays reachable.
- `/cart` is a minimal placeholder that reads the same context. The temporary A11 header badge is removed.

| Case | Result |
|---|---|
| `npm test`: 2 × ₹50 + 1 × ₹30 | 3 items, ₹130.00 ✔; minus one notebook → 2 items, ₹80.00 ✔ |
| Expo web: Ramune ₹120 × 2 + Matcha ₹95 | bar `3 items · ₹335.00` |
| − Ramune once | `2 items · ₹215.00` ([screenshot](docs/screenshots/a13-bar-category.png)) |
| Back to Home | same summary, above the tab bar, last section visible ([screenshot](docs/screenshots/a13-bar-home.png)) |
| View Cart | `/cart` opens with the same totals ([screenshot](docs/screenshots/a13-cart-route.png)); Back keeps the basket |
| Remove every unit | bar disappears immediately |

## Milestone 14: Interactive cart screen

- `/cart` is a `FlatList` of unique rows (`keyExtractor = product.id`). Each `CartRow` shows the image, name,
  **pack size** (`200 ml`), unit price, **selected count** and line total (`price × count`).
- `CartRow` is presentational. It receives `onIncrease / onDecrease / onRemove` callbacks, and all logic stays in the
  provider: `addToCart`, `decrementQuantity`, `removeFromCart(id)` (filter out one row) and `clearCart()`.
- **Clear cart** asks first (`Alert` with Cancel / Clear on native, `window.confirm` on web, because
  react-native-web's Alert has no buttons).
- The footer total and item count come from the same `useCart()` values as the floating bar.
- An empty basket shows 空 *"Your basket is empty"* with **Start Shopping** (`dismissAll()` back to the tabs). There is
  no footer, no stale total and no checkout button.

| Case | Result |
|---|---|
| `npm test`: ₹80 × 2 + ₹25 × 3 | 5 units, 2 rows, ₹235.00 ✔; remove ₹80 row → ₹75.00, other row untouched ✔ |
| Expo web: Ramune ×2, Boba ×3, Notebook ×1 | 3 rows, `6 items · ₹797.00` ([screenshot](docs/screenshots/a14-cart.png)) |
| + Notebook, − Boba | footer and floating bar both `6 items · ₹758.00` |
| ✕ Ramune | rows Boba + Notebook, `4 items · ₹518.00` |
| Clear cart → Cancel | unchanged (`4 items · ₹518.00`) |
| Clear cart → Confirm | empty view, no footer ([screenshot](docs/screenshots/a14-empty.png)) |
| Back to Stationery | Notebook shows `ADD`, bar hidden; re-adding gives `1 item · ₹110.00` |
| − last unit in cart → Start Shopping | empty view, then Home with no bar |

## Milestone 15: Complete and hardened shopping flow

### State shape and contracts

```ts
// src/types/cart.ts — the ONLY cart state (one useState in CartProvider)
type CartItem = { product: Product; count: number };
```

| Action / value | Contract |
|---|---|
| `addToCart(product)` | existing id → `count + 1` and **store the newest product snapshot**; new id → append `{ product, count: 1 }` |
| `decrementQuantity(id)` | `count − 1`; a row reaching 0 is removed; an unknown id is a no-op |
| `removeFromCart(id)` | drop that row only |
| `clearCart()` | `[]` |
| `getProductCount(id)` | selected count, 0 if absent (drives ADD vs stepper) |
| `totalItems`, `totalAmount` | **derived** each render with `reduce`; never stored |

- **Package quantity ≠ selected count.** `product.quantity` is text from the database describing one pack
  (`'200 ml'`, `'3 pcs'`). `count` is how many packs the shopper picked. The cart shows both: `200 ml · ₹120.00 each`
  and stepper `2`.
- **One provider** (`CartProvider` around the root `Stack`). ProductCard, FloatingCartBar, CartRow and the cart footer
  all read it. None of them keeps its own copy.
- **Cold restart resets the cart.** The basket lives only in React memory, so reloading or killing the app starts
  empty. Persistence (AsyncStorage / per-user server cart) is a later topic. Cart actions **never write** to Supabase:
  the anon role only has `SELECT`, and a checksum of `products` was identical before and after a full cart session.

### Bug found and fixed: stale price in the cart

*Repro:* ADD Scientific Calculator (₹899). An admin lowers the price to ₹799 in Supabase. Reopen Study Gear: the
card shows **₹799**, tap **+**. *Before:* the bar and cart charged `2 × ₹899 = ₹1798.00` with "₹899.00 each", because
`addToCart` kept the product object from the first ADD. *Fix* (`src/context/cart-ops.ts`): the `map` now stores the
newest snapshot (`{ product, count: count + 1 }`). *After:* `2 items · ₹1598.00`, "₹799.00 each". There is a regression
test in `tests/cart-ops.test.ts`, which failed before the fix and passes after it.
*Remaining limit:* pressing **−** only has the id, so it does not refresh the price. Until checkout validates prices on
the server, the cart is an estimate.

### Regression matrix (Expo web against the local Supabase test project; `npm test` 9/9; `tsc` + lint clean)

| # | Flow | Expected | Observed |
|---|---|---|---|
| 1 | Ramune ×2 + Matcha (Drinks) → Lantern Lamp +, − (Study Gear) | 4 items · ₹985.00 | card `1`, bar ✔ ([screenshot](docs/screenshots/a15-cross-shelf.png)) |
| 2 | Home bar → cart | rows 240 + 95 + 650, footer = bar | `4 items · ₹985.00` ✔ ([screenshot](docs/screenshots/a15-cart-agrees.png)) |
| 3 | ✕ Matcha → back to Drinks | Matcha shows ADD, Ramune 2, `3 · ₹890.00` | ✔ |
| 4 | Clear cart (confirm) → back | bar hidden, cards ADD | ✔ |
| 5 | Re-add after clear | `1 item · ₹120.00` | ✔ |
| 6 | Reload app | cart resets (in-memory, documented) | ✔ |
| 7 | DB price change mid-session | cart uses new price | ✔ after fix (was ₹1798.00) |
| 8 | Festival Corner with items in cart | 空 empty shelf + bar | ✔ ([screenshot](docs/screenshots/a15-states.png)) |
| 9 | `/category/999` | 迷子 not found | ✔ |
| 10 | Unreachable Supabase | 錯誤 network message + Try again | ✔ |
| 11 | 5 rapid + taps | +5 exactly | ✔ (A12) |
| 12 | Accessible names: Home, odd shelf (3), even shelf (4), cart | 0 unnamed buttons, 0 unlabeled images | ✔ |
| 13 | Products checksum before/after rows 1–7 | unchanged | ✔ `5a2d19fc…` both |

---

# Week 5 · Accounts with Supabase Auth

## Milestone 16: Signup / sign-in form

- `src/app/signup.tsx` has one screen with a **Create account / Sign in** switch. Signup asks for full name, email,
  password and confirm password; sign-in asks only for email and password.
- Inputs are controlled (`value` + `onChangeText`). Passwords use `secureTextEntry`, email uses
  `keyboardType="email-address"` + `autoCapitalize="none"`, the name uses `words`, and autofill hints are set
  (`new-password` / `current-password`).
- The form is wrapped in `KeyboardAvoidingView` + `ScrollView` (`keyboardShouldPersistTaps="handled"`), so the
  submit button can always be scrolled to.
- Validation lives in `src/lib/auth-form.ts` (pure, unit-tested):

  | Mode | Valid when |
  |---|---|
  | signup | trimmed name ≠ '' · trimmed email looks like `x@y.tld` · password ≥ 8 chars · confirm === password |
  | sign-in | trimmed email looks valid · password ≠ '' (no confirmation, no length rule) |

  Name and email are trimmed. **The password is never trimmed or changed**, so `'onigiri-88 '` ≠ `'onigiri-88'`.
- Errors render under each field with `accessibilityRole="alert"`. Switching modes keeps name/email but **clears
  both passwords, all errors and the notice**.
- At this checkpoint a valid submit only shows *"Form looks good! Account creation is not connected yet."*. Nothing
  claims to be signed in.
- Home has a new **会員 Account** button in the location row → `/signup`. The screen also has its own *Back to the
  store* link.

| Case (Expo web + `npm test`, 15/15) | Result |
|---|---|
| Submit blank signup | 4 field errors ([screenshot](docs/screenshots/a16-blank.png)) |
| `aiko@campus`, 7-char password, mismatch | email / length / match errors ([screenshot](docs/screenshots/a16-invalid.png)) |
| Confirm with a trailing space | "Passwords do not match" (password not trimmed) |
| Valid signup | local notice only, route stays `/signup` ([screenshot](docs/screenshots/a16-valid-local.png)) |
| Switch to Sign in | no confirm field, password emptied and masked (`type=password`), errors cleared ([screenshot](docs/screenshots/a16-signin-mode.png)) |
| Sign in with blank password | "Password is required." only |
| 320 × 568 viewport, all errors shown | submit scrolls fully into view (top 410 / bottom 458 of 568) ([screenshot](docs/screenshots/a16-small-screen.png)) |

*Not yet verified on a physical phone:* the on-screen keyboard. Web has no soft keyboard, so the small-viewport
check above stands in for it until the device run in A20.

## Milestone 17: Form connected to Supabase Auth

- The form reuses the same `utils/supabase.ts` client (URL + **publishable** key only). With no client it shows the
  configuration message and sends nothing.
- **Signup** calls `supabase.auth.signUp({ email, password, options: { data: { full_name } } })` and **sign-in** calls
  `signInWithPassword`. Passwords go only to Supabase Auth; there is no `users` table of our own.
- A `useRef` lock blocks double submits in the same frame and `pending` disables the button
  (`Creating account…` + `ActivityIndicator`). Errors map to short messages (`authErrorMessage`); network failures
  are caught.
- **Only `data.session` counts as signed in.** With a session: passwords clear, then `router.replace('/profile')`.
  A user with no session (email confirmation on) stays on the form with *"Account created, but there is no session
  yet…"*.
- `/profile` is a temporary placeholder at this checkpoint (A18 makes it real).

**Test project:** a local Supabase stack with *Confirm email* **off**, so signups get immediate sessions. For the
no-session case it was briefly switched **on** and then back off.

| Case | Result |
|---|---|
| Signup `aiko.a17@konbini.dev` / "Aiko Tanaka" | `/profile`; `auth.users` row with `full_name = Aiko Tanaka`, confirmed, 1 session |
| 5 taps on Create account in one tick | 5 taps delivered, **1** `/auth/v1` request; button shows `Creating account…` ([screenshot](docs/screenshots/a17-pending.png)) |
| Sign in with wrong password | "Wrong email or password.", stays on `/signup` ([screenshot](docs/screenshots/a17-wrong-password.png)) |
| Sign in with the right password | `/profile` ([screenshot](docs/screenshots/a17-profile-placeholder.png)) |
| Signup with confirmation required | no session → stays on form with confirmation notice, passwords cleared ([screenshot](docs/screenshots/a17-no-session.png)); `auth.sessions` = 0 |
| Sign in before confirming | "Please confirm your email first, then sign in." |
| Supabase unreachable | "Network request failed…", button re-enabled, no navigation ([screenshot](docs/screenshots/a17-offline.png)) |
| Tokens / passwords in dev-server logs, `console.log` in app code | none found (grep for `eyJ…`, `access_token`, test passwords) |

## Milestone 18: Protected profile

- The Home **会員 Account** button now opens `/profile`.
- `src/app/profile.tsx` is a guard plus a view:
  1. `getSession()`: if there is no local session → `router.replace('/signup')`. Replace means Back can't return to
     the profile.
  2. `getUser()`: asks the **Auth server** to confirm the user (a stored session alone is not proof).
  3. Exactly one state renders: **checking** (spinner, no details) · **ready** · **network** (圏外 + Retry) ·
     **invalid** (期限 + Sign In) · **config**. Private fields exist only inside `ready`.
- The view shows initials, `user_metadata.full_name`, email and *Member since* (`created_at`). Helpers in
  `src/lib/profile.ts` fall back to *Konbini member*, email-based initials and *Unknown* date. Metadata is used
  **only for display**, never for permissions (users can edit their own metadata).
- An `active` flag in the effect cleanup stops updates after unmount. Each result is tagged with its attempt number, so
  Retry never shows a previous user while loading. Network vs invalid errors are told apart with
  `isAuthRetryableFetchError`.
- Client routing is a **UX guard only**. The real data protection is RLS in the database.

| Case (local test project) | Result |
|---|---|
| Fresh browser (storage cleared) → Account | `/signup`; a 20 ms watcher saw **no** private UI; Back → Home |
| Sign in `aiko.a17@konbini.dev` | **Aiko Tanaka**, `aiko.a17@konbini.dev`, initials AT ([screenshot](docs/screenshots/a18-profile.png)) |
| `/auth/v1` requests failing (simulated offline) | 圏外 "You seem to be offline" + Retry; no name rendered ([screenshot](docs/screenshots/a18-offline.png)) |
| Connectivity restored → Retry | profile shows Aiko Tanaka |
| Session revoked server-side (`auth.sessions` row deleted) | 期限 "Please sign in again" + Sign In, no private data ([screenshot](docs/screenshots/a18-invalid-session.png)) |
| User created with **no** `full_name` | "Konbini member", initials `NO` from email ([screenshot](docs/screenshots/a18-no-metadata.png)) |
| `npm test` (helpers incl. junk metadata `{evil:true}`) | 19/19 pass |

## Milestone 19: Session persistence and logout

**Client setup (`utils/supabase.ts`)**: `react-native-url-polyfill/auto` plus `createClient(url, key, { auth: { storage:
AsyncStorage (native only), autoRefreshToken: true, persistSession: true, detectSessionInUrl: false } })`. The **SDK**
saves and refreshes the session; the app never stores a token, a password or an `isLoggedIn` flag itself. Web keeps
the SDK's default `localStorage`.

**Lifecycle (`src/app/_layout.tsx`)**: on native, an `AppState` listener calls `startAutoRefresh()` when the app is
active and `stopAutoRefresh()` in the background. The listener is removed on cleanup.

**Logout (`profile.tsx`)**: `signOut({ scope: 'local' })`. The button is disabled with a spinner while it runs.
- Re-verification runs on every **focus** (`useFocusEffect`), so Back or a deep link to `/profile` checks the
  session again. A `SIGNED_OUT` listener drops the user from the screen immediately.
- Guests can still browse the whole catalogue.

### Bug found and fixed: logout could leak the basket

*Repro (first version):* sign in, add Ramune ×1, go offline, press **Sign out**. The app landed on `/signup` with
**no message**, and the floating bar still showed **`1 item · ₹120.00`** for the next person.
*Cause:* in this SDK version `signOut({ scope: 'local' })` **deletes the device session first** and only then asks the
server to revoke the refresh token. That fires `SIGNED_OUT`, and the profile listener navigated away mid-logout. The
network error then came back to an unmounted screen, and the code that cleared the cart only ran on the "no error"
path.
*Fix:* (1) `CartProvider` listens for `SIGNED_OUT` and empties the basket for **any** sign-out. (2) `logout()`
decides the outcome by checking **whether a session still exists**. If one does, it shows *"Could not sign out. You
are still signed in."* and does not pretend. If the device is signed out but the server revoke failed, `/signup`
shows *"Signed out on this device. The server could not be reached, so the old session could not be revoked
remotely; it will expire on its own."* (3) The listener skips navigation while our own logout runs.

### Session persistence ≠ cart persistence

The **session** is saved by the Auth SDK (AsyncStorage / localStorage) and survives a restart. The **cart** is plain
React state: it resets on restart and is wiped on sign-out. These are deliberately separate. The classroom
AsyncStorage setup is **not** a complete production security solution: AsyncStorage is unencrypted. A production app
would use encrypted storage (e.g. SecureStore-backed), short token lifetimes and server-side revocation.

### Account-switching test sequence (two disposable accounts, Expo web, local project)

| # | Step | Expected | Observed |
|---|---|---|---|
| 1 | Clear storage, sign in **Aiko**, **quit the browser** | session stored by SDK | 1 auth key in storage |
| 2 | Cold launch → Account | Aiko's profile without signing in | **Aiko Tanaka** ✔ ([screenshot](docs/screenshots/a19-session-after-restart.png)) |
| 3 | Add Ramune ×2 → Sign out **offline** | device signed out, honest notice, basket cleared | `/signup` + "Signed out on this device…", 0 auth keys ✔ ([screenshot](docs/screenshots/a19-offline-logout.png)) |
| 4 | Back | no profile, no basket | `/`, bar hidden, no private UI ✔ |
| 5 | Open Bottles & Drinks | guest catalogue works, Ramune shows ADD | ✔ |
| 6 | Sign in **Yuki** | only Yuki's identity | "Yuki Sato", "Aiko" nowhere on screen, bar hidden ✔ |
| 7 | Sign out online | `/signup`, no warning, server session revoked | ✔ (Yuki's in-app sessions revoked in `auth.sessions`) |
| 8 | Deep link `/profile` after logout (new launch) | redirected to `/signup`, nothing private | ✔ ([screenshot](docs/screenshots/a19-deeplink-after-logout.png)) |

**Not yet verified on a device:** the AsyncStorage adapter and the AppState foreground/background refresh only run
on native. They are type-checked but still need a phone/emulator run (see A20).
