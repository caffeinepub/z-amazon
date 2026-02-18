import type { Cart, CartItem, Product } from '../backend';

export interface CartItemWithProduct extends CartItem {
  product: Product;
}

export function calculateSubtotal(items: CartItemWithProduct[]): number {
  return items.reduce((sum, item) => {
    return sum + Number(item.product.price) * Number(item.quantity);
  }, 0);
}

export function mergeCartItems(items: CartItem[]): CartItem[] {
  const merged = new Map<string, CartItem>();
  
  items.forEach(item => {
    const key = item.productId.toString();
    const existing = merged.get(key);
    
    if (existing) {
      merged.set(key, {
        productId: item.productId,
        quantity: existing.quantity + item.quantity,
      });
    } else {
      merged.set(key, { ...item });
    }
  });
  
  return Array.from(merged.values());
}

export function createEmptyCart(): Cart {
  return {
    items: [],
    lastUpdated: BigInt(Date.now() * 1_000_000),
  };
}
