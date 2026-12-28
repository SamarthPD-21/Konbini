export type Category = {
  id: string; // database bigint, normalised to a string for routing
  name: string;
  image: string; // HTTPS image URL
  kanji: string; // shelf label, e.g. 弁当
};
