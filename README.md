# コンビニ・キャンパス · Konbini Campus

> *"Ready for your next class, senpai"*

A Japanese-konbini themed **CampusStore** browsing app built with Expo + React Native.
In Japan a *konbini* is the corner convenience store that sells snacks, stationery and daily needs,
which is exactly what a campus essentials store is.

**Student:** Samarth Deshpande · 24BCS10331

## Run

```bash
npm install
npx expo start      # press a (Android), i (iOS) or w (web), or scan the QR in Expo Go
```

## Milestone 1: Static home shell
- Shop-sign header: brand, Japanese name, tagline, `営業中 OPEN` badge (flexDirection row)
- Campus location row and a red noren curtain row built with Flexbox
- Search `TextInput` (uncontrolled for now)
- `ScrollView` with "Shop by Category" title and intro text
- All styles in `StyleSheet.create`, `SafeAreaView` for notches

## Milestone 2: Interactive home + data-driven categories
- `searchQuery` state drives a **controlled** `TextInput` (`value` + `onChangeText`)
- ✕ clear button renders only when the input is non-empty; `探索中 · Searching for: …` preview only when `trim()` is non-empty (no filtering yet)
- `src/data/categories.ts` exports the `Category` type and 5 konbini shelves
- `src/components/CategoryCard.tsx`: reusable, typed `onPress(category)` callback, accessible `Pressable`
- Home renders `categories.map(...)` with `key={category.id}` into a 2-column `flexWrap` grid
- Tapping a shelf shows an `Alert` with that shelf's name
- Illustrations are bundled locally (`assets/images/konbini`) and looked up by key in `src/data/artwork.ts`, with a kanji fallback tile if one is missing

## Milestone 3: Category navigation
- Root `src/app/_layout.tsx` is a **Stack** (sumi header, gold back arrow); `src/app/(tabs)/_layout.tsx` keeps the native tabs (Home + Explore)
- One dynamic route, `src/app/category/[id].tsx`, serves every shelf
- Home calls `router.push({ pathname: '/category/[id]', params: { id } })` inside the card's press callback
- `useLocalSearchParams<{ id: string }>()` + `categories.find(...)`; header title is `category?.name ?? 'Category'`
- `/category/999` shows a **迷子 "Category not found"** screen with a back button (falls back to Home on a cold deep link)
- Explore tab rewritten as a Konbini store guide (hours, how to browse, glossary)

## Milestone 4: Product data + reusable ProductCard
- `src/data/products.ts` exports `Product { id, categoryId, name, price: number, quantity, image }` and **19 products** (3–4 per shelf); every `categoryId` matches a real `Category.id`
- `src/components/ProductCard.tsx` takes `product: Product` and `onAdd: (product: Product) => void`; shows illustration, 2-line name, pack size and `₹` price (added in the UI, not stored in data)
- Category screen: `products.filter(p => p.categoryId === id)` rendered with `ScrollView` + `map` and `key={product.id}`
- **ADD** shows a product-specific "Cart coming soon" `Alert`; there's no cart state
- Unknown category handling unchanged
