export const COLOR_OPTIONS = [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Red', hex: '#dc2626' },
  { name: 'Blue', hex: '#2563eb' },
  { name: 'Green', hex: '#16a34a' },
  { name: 'Brown', hex: '#8b5e3c' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Navy', hex: '#1e3a5f' },
  { name: 'Gray', hex: '#6b7280' },
  { name: 'Beige', hex: '#d4b896' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'Purple', hex: '#9333ea' },
];

export const PRODUCT_TYPES = ["Man", "Women", "Kids", "Footwear", "Accessories"];
export const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
export const MIN_PRICE = 30;
export const MAX_PRICE = 1099;

export function getColorHex(name) {
  return COLOR_OPTIONS.find((c) => c.name === name)?.hex || '#ccc';
}
