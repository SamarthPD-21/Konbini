export type Product = {
  id: string; // database bigint, normalised to a string
  name: string;
  image: string; // HTTPS image URL
  category_id: string; // matches Category.id
  quantity: string; // pack size, e.g. '3 pcs'
  price: number; // rupees; '₹' is added by the UI
};
