import type { Category } from '@/types/category';

// TEMPORARY (A9 checkpoint): Home now loads shelves from Supabase, but the category screen still
// looks up its shelf here until A10. IDs match the seeded database (category ids 6–11 on the test project).
export const categories: Category[] = [
  { id: '6', name: 'Bento & Snacks', image: 'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-bento.png', kanji: '弁当' },
  { id: '7', name: 'Stationery Shelf', image: 'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-stationery.png', kanji: '文具' },
  { id: '8', name: 'Study Gear', image: 'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-study.png', kanji: '勉強' },
  { id: '9', name: 'Bottles & Drinks', image: 'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-drinks.png', kanji: '飲物' },
  { id: '10', name: 'Dorm Essentials', image: 'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-dorm.png', kanji: '寮' },
  // Valid shelf that is intentionally empty until the campus festival.
  { id: '11', name: 'Festival Corner', image: 'https://raw.githubusercontent.com/SamarthPD-21/Konbini/main/assets/images/konbini/cat-festival.png', kanji: '祭り' },
];
