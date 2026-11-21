export const PRODUCTS = {
  REMOVE_ADS: 'remove_ads'
} as const;

export type ProductId = typeof PRODUCTS[keyof typeof PRODUCTS];

export function isValidProduct(productId: string): productId is ProductId {
  return Object.values(PRODUCTS).includes(productId as ProductId);
}
