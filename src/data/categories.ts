export type Category = {
  id: string;
  name: string;
  image: string;
  kanji: string;
};

export const categories: Category[] = [
  { id: '1', name: 'Bento & Snacks', image: 'cat-bento', kanji: '弁当' },
  { id: '2', name: 'Stationery Shelf', image: 'cat-stationery', kanji: '文具' },
  { id: '3', name: 'Study Gear', image: 'cat-study', kanji: '勉強' },
  { id: '4', name: 'Bottles & Drinks', image: 'cat-drinks', kanji: '飲物' },
  { id: '5', name: 'Dorm Essentials', image: 'cat-dorm', kanji: '寮' },
  // Valid shelf that is intentionally empty until the campus festival.
  { id: '6', name: 'Festival Corner', image: 'cat-festival', kanji: '祭り' },
];
