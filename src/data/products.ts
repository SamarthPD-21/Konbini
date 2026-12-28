// TEMPORARY (A9 checkpoint): local products until A10 loads them from Supabase.
export type Product = {
  id: string;
  categoryId: string; // must match a Category.id from categories.ts
  name: string;
  price: number; // rupees; the ₹ symbol is added by the UI
  quantity: string;
  image: string;
};

export const products: Product[] = [
  // 1 · Bento & Snacks
  { id: 'p1', categoryId: '6', name: 'Tuna Mayo Onigiri Trio', price: 120, quantity: '3 pcs', image: 'p-onigiri' },
  { id: 'p2', categoryId: '6', name: 'Chicken Katsu Bento Box', price: 220, quantity: '1 box · 450 g', image: 'p-katsu-bento' },
  { id: 'p3', categoryId: '6', name: 'Fresh Melon Pan', price: 90, quantity: '2 buns', image: 'p-melon-pan' },
  { id: 'p4', categoryId: '6', name: 'Soy Glazed Senbei Crackers', price: 80, quantity: '150 g', image: 'p-senbei' },

  // 2 · Stationery Shelf
  { id: 'p5', categoryId: '7', name: 'Sumi Black Gel Pen Set', price: 150, quantity: 'Pack of 5', image: 'p-gel-pens' },
  { id: 'p6', categoryId: '7', name: 'B5 Grid Notebook', price: 110, quantity: '120 pages', image: 'p-notebook' },
  { id: 'p7', categoryId: '7', name: 'Sakura Sticky Notes', price: 70, quantity: '4 pads', image: 'p-sticky' },
  { id: 'p8', categoryId: '7', name: 'Exam-Ready Geometry Box', price: 160, quantity: '9-piece set', image: 'p-geometry' },

  // 3 · Study Gear
  { id: 'p9', categoryId: '8', name: 'Library-Quiet Earbuds', price: 1499, quantity: '1 pair', image: 'p-earbuds' },
  { id: 'p10', categoryId: '8', name: 'Scientific Calculator', price: 899, quantity: '1 unit', image: 'p-calculator' },
  { id: 'p11', categoryId: '8', name: 'Lantern Glow Desk Lamp', price: 650, quantity: '1 unit · USB', image: 'p-lamp' },

  // 4 · Bottles & Drinks
  { id: 'p12', categoryId: '9', name: 'Matcha Latte Can', price: 95, quantity: '250 ml', image: 'p-matcha' },
  { id: 'p13', categoryId: '9', name: 'Ramune Marble Soda', price: 120, quantity: '200 ml', image: 'p-ramune' },
  { id: 'p14', categoryId: '9', name: 'Insulated Steel Bottle', price: 599, quantity: '750 ml', image: 'p-bottle' },
  { id: 'p15', categoryId: '9', name: 'Brown Sugar Boba Tea', price: 149, quantity: '350 ml', image: 'p-boba' },

  // 5 · Dorm Essentials
  { id: 'p16', categoryId: '10', name: 'Futon Memory Pillow', price: 499, quantity: '1 pc', image: 'p-pillow' },
  { id: 'p17', categoryId: '10', name: 'Bamboo Toothbrush Kit', price: 129, quantity: 'Brush + paste', image: 'p-toothbrush' },
  { id: 'p18', categoryId: '10', name: 'Hostel Laundry Pods', price: 249, quantity: '20 pods', image: 'p-laundry' },
  { id: 'p19', categoryId: '10', name: 'Uwabaki Room Slippers', price: 199, quantity: '1 pair · UK 8', image: 'p-slippers' },
];
