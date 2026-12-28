# コンビニ・キャンパス · Konbini Campus

> *"Ready for your next class, senpai"*

A Japanese-konbini themed **CampusStore** browsing app built with Expo + React Native + TypeScript.
In Japan a *konbini* is the corner convenience store that sells snacks, stationery and daily needs,
which is exactly what a campus essentials store is. The app is a **browsing interface, not a checkout**.

**Student:** Samarth Deshpande · 24BCS10331

<p>
  <img src="docs/screenshots/katana-intro.png" width="180" />
  <img src="docs/screenshots/katana-split.png" width="180" />
  <img src="docs/screenshots/home.png" width="180" />
  <img src="docs/screenshots/category-bento.png" width="180" />
</p>
<p>
  <img src="docs/screenshots/empty-shelf.png" width="180" />
  <img src="docs/screenshots/not-found.png" width="180" />
  <img src="docs/screenshots/explore.png" width="180" />
</p>

## Run

```bash
npm install
npx expo start      # press a (Android), i (iOS) or w (web), or scan the QR code with Expo Go
```

## Theme
| | |
|---|---|
| Palette | sumi ink `#1A1614`, washi paper `#FBF5EA`, torii vermilion `#C8302C`, lantern gold `#E3B448`, sakura `#F4B6C2` (`src/constants/konbini.ts`) |
| Shelves | 弁当 Bento & Snacks · 文具 Stationery Shelf · 勉強 Study Gear · 飲物 Bottles & Drinks · 寮 Dorm Essentials · 祭り Festival Corner |
| Art | Locally bundled illustrations (`assets/images/konbini`) with seigaiha wave pattern and red hanko stamps, so they work offline |
| Motion | Katana intro that slices the shop sign in half, a katana slash across the home sign (tap the sign to slash again) and on each shelf header, and falling sakura petals. All built with React Native's built-in `Animated` API (no extra library) |

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)  ── KatanaIntro overlay plays once on launch
 ├── (tabs)  NativeTabs (src/app/(tabs)/_layout.tsx)
 │    ├── index    Home: header, search preview, category grid
 │    └── explore  Store guide: hours, how to browse, glossary
 └── category/[id]  one dynamic screen for every shelf
        Home ─ tap CategoryCard ─▶ router.push({ pathname: '/category/[id]', params: { id } })
        valid id + products  ─▶ 2-column FlatList of ProductCards
        valid id, 0 products ─▶ ListEmptyComponent "空 This shelf is empty… for now"
        unknown id (/category/999) ─▶ "迷子 Category not found" + Back to the store
        ADD ─▶ Alert "<product> … cart coming soon"
```

## Folder tree

```text
src/
  app/
    _layout.tsx            root Stack + KatanaIntro
    (tabs)/
      _layout.tsx          native tabs
      index.tsx            Home
      explore.tsx          Store guide
    category/
      [id].tsx             dynamic shelf screen (FlatList)
  components/
    CategoryCard.tsx       reusable shelf card (onPress callback)
    ProductCard.tsx        reusable product card (onAdd callback)
    KatanaIntro.tsx        launch animation: sign sliced in two
    KatanaSlash.tsx        reusable katana streak overlay
    SakuraPetals.tsx       looping falling petals
    app-tabs.tsx           native tab bar (themed)
    app-tabs.web.tsx       web tab bar (themed)
  constants/
    konbini.ts             colour palette
  data/
    categories.ts          Category type + 6 shelves
    products.ts            Product type + 19 products
    artwork.ts             image key → bundled illustration
```

## TypeScript models

```ts
export type Category = {
  id: string;
  name: string;
  image: string; // key into artwork.ts
  kanji: string; // shelf label, e.g. '弁当'
};

export type Product = {
  id: string;
  categoryId: string; // must match a Category.id
  name: string;
  price: number;      // rupees; '₹' is added in the UI
  quantity: string;   // pack size, e.g. '3 pcs'
  image: string;      // key into artwork.ts
};
```

## Test scenarios

| # | Steps | Expected |
|---|---|---|
| 1 | Launch app | Katana intro slices the sign, halves fall away, Home appears; slash crosses the header |
| 2 | Type `matcha` in search | ✕ button appears, `探索中 · Searching for: matcha` preview shows (no filtering) |
| 3 | Type only spaces | ✕ shows, preview stays hidden (`trim()`) |
| 4 | Tap ✕ | Input clears, ✕ and preview disappear |
| 5 | Tap each of the 6 shelves | Correct shelf opens with matching header title |
| 6 | Open Study Gear | Exactly 3 items, 2 per row, last card stays half-width |
| 7 | Tap ADD on "Ramune Marble Soda" | Alert names *Ramune Marble Soda*; no cart counter changes |
| 8 | Open Festival Corner | Header shows "0 items", empty-shelf message (空) |
| 9 | Open `/category/999` | "迷子 Category not found" with a different layout from scenario 8 |
| 10 | Back from any shelf | Returns to Home with tabs visible |
| 11 | Switch to Explore tab and back | Search text and Home state still intact |
| 12 | Tap the KONBINI CAMPUS sign | Katana slash replays |

## Milestones

| Tag | What was added |
|---|---|
| `assignment-1` | Static home shell: shop-sign header, OPEN badge row, location row, noren curtain row, search input, ScrollView section |
| `assignment-2` | Controlled search with clear button and preview, `Category` data, reusable `CategoryCard`, `map` grid with `flexWrap`, Alert on tap |
| `assignment-3` | Root Stack + tabs group, dynamic `category/[id]` route, `router.push`, `find`, `?.`/`??` title fallback, not-found screen, Explore guide |
| `assignment-4` | `Product` data (19 items), reusable `ProductCard` with typed `onAdd`, `filter` by `categoryId`, ADD alert |
| `assignment-5` | Two-column `FlatList` (`keyExtractor`, `numColumns`, `columnWrapperStyle`, header and empty components), empty Festival shelf, katana animations, README |

## Viva notes
- **Text vs raw text:** React Native only renders strings inside `<Text>`; a bare string in a `<View>` throws.
- **Controlled input:** `value={searchQuery}` + `onChangeText={setSearchQuery}`, so state is the single source of truth.
- **find vs filter:** a route id points to *one* category (`find`), but a shelf holds *many* products (`filter`).
- **renderItem / keyExtractor:** `renderItem` receives `{ item, index }`; `keyExtractor` returns the stable `item.id`.
- **FlatList over ScrollView + map:** FlatList only renders what is on screen, which matters as the catalogue grows.
- **ADD is an Alert:** cart state (Context/storage) is outside the two-class syllabus.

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
