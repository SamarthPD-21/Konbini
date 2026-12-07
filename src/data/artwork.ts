import type { ImageSourcePropType } from 'react-native';

// Bundled illustrations, looked up by the `image` key stored on each category/product.
// Local files work offline, so the store still looks right on a flaky campus Wi-Fi.
export const artwork: Record<string, ImageSourcePropType> = {
  'cat-bento': require('@/assets/images/konbini/cat-bento.png'),
  'cat-stationery': require('@/assets/images/konbini/cat-stationery.png'),
  'cat-study': require('@/assets/images/konbini/cat-study.png'),
  'cat-drinks': require('@/assets/images/konbini/cat-drinks.png'),
  'cat-dorm': require('@/assets/images/konbini/cat-dorm.png'),
};
