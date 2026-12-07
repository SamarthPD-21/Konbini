import type { ImageSourcePropType } from 'react-native';

// Bundled illustrations, looked up by the `image` key stored on each category/product.
// Local files work offline, so the store still looks right on a flaky campus Wi-Fi.
export const artwork: Record<string, ImageSourcePropType> = {
  'cat-bento': require('@/assets/images/konbini/cat-bento.png'),
  'cat-stationery': require('@/assets/images/konbini/cat-stationery.png'),
  'cat-study': require('@/assets/images/konbini/cat-study.png'),
  'cat-drinks': require('@/assets/images/konbini/cat-drinks.png'),
  'cat-dorm': require('@/assets/images/konbini/cat-dorm.png'),
  'cat-festival': require('@/assets/images/konbini/cat-festival.png'),

  // products
  'p-onigiri': require('@/assets/images/konbini/p-onigiri.png'),
  'p-katsu-bento': require('@/assets/images/konbini/p-katsu-bento.png'),
  'p-melon-pan': require('@/assets/images/konbini/p-melon-pan.png'),
  'p-senbei': require('@/assets/images/konbini/p-senbei.png'),
  'p-gel-pens': require('@/assets/images/konbini/p-gel-pens.png'),
  'p-notebook': require('@/assets/images/konbini/p-notebook.png'),
  'p-sticky': require('@/assets/images/konbini/p-sticky.png'),
  'p-geometry': require('@/assets/images/konbini/p-geometry.png'),
  'p-earbuds': require('@/assets/images/konbini/p-earbuds.png'),
  'p-calculator': require('@/assets/images/konbini/p-calculator.png'),
  'p-lamp': require('@/assets/images/konbini/p-lamp.png'),
  'p-matcha': require('@/assets/images/konbini/p-matcha.png'),
  'p-ramune': require('@/assets/images/konbini/p-ramune.png'),
  'p-bottle': require('@/assets/images/konbini/p-bottle.png'),
  'p-boba': require('@/assets/images/konbini/p-boba.png'),
  'p-pillow': require('@/assets/images/konbini/p-pillow.png'),
  'p-toothbrush': require('@/assets/images/konbini/p-toothbrush.png'),
  'p-laundry': require('@/assets/images/konbini/p-laundry.png'),
  'p-slippers': require('@/assets/images/konbini/p-slippers.png'),
};
