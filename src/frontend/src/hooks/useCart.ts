import { useCallback, useMemo } from 'react';
import { useGetCart, useUpdateCart, useClearCart, useGetProducts } from './useQueries';
import { useInternetIdentity } from './useInternetIdentity';
import { mergeCartItems, calculateSubtotal, createEmptyCart } from '../state/cart';
import type { CartItem, Product } from '../backend';

export function useCart() {
  const { identity } = useInternetIdentity();
  const { data: cart, isLoading: cartLoading } = useGetCart();
  const { data: products = [] } = useGetProducts();
  const updateCartMutation = useUpdateCart();
  const clearCartMutation = useClearCart();

  const isAuthenticated = !!identity;

  const cartItems = useMemo(() => {
    if (!cart || !cart.items) return [];
    
    return cart.items
      .map(item => {
        const product = products.find(p => p.productId === item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [cart, products]);

  const subtotal = useMemo(() => calculateSubtotal(cartItems), [cartItems]);

  const itemCount = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + Number(item.quantity), 0);
  }, [cartItems]);

  const addToCart = useCallback(
    async (productId: bigint, quantity: bigint = BigInt(1)) => {
      if (!isAuthenticated) {
        throw new Error('Please log in to add items to cart');
      }

      const currentItems = cart?.items || [];
      const existingItem = currentItems.find(item => item.productId === productId);

      let newItems: CartItem[];
      if (existingItem) {
        newItems = currentItems.map(item =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        newItems = [...currentItems, { productId, quantity }];
      }

      await updateCartMutation.mutateAsync({
        items: mergeCartItems(newItems),
        lastUpdated: BigInt(Date.now() * 1_000_000),
      });
    },
    [cart, isAuthenticated, updateCartMutation]
  );

  const updateQuantity = useCallback(
    async (productId: bigint, quantity: bigint) => {
      if (!isAuthenticated) return;

      const currentItems = cart?.items || [];
      let newItems: CartItem[];

      if (quantity <= BigInt(0)) {
        newItems = currentItems.filter(item => item.productId !== productId);
      } else {
        newItems = currentItems.map(item =>
          item.productId === productId ? { ...item, quantity } : item
        );
      }

      await updateCartMutation.mutateAsync({
        items: mergeCartItems(newItems),
        lastUpdated: BigInt(Date.now() * 1_000_000),
      });
    },
    [cart, isAuthenticated, updateCartMutation]
  );

  const removeFromCart = useCallback(
    async (productId: bigint) => {
      if (!isAuthenticated) return;

      const currentItems = cart?.items || [];
      const newItems = currentItems.filter(item => item.productId !== productId);

      await updateCartMutation.mutateAsync({
        items: newItems,
        lastUpdated: BigInt(Date.now() * 1_000_000),
      });
    },
    [cart, isAuthenticated, updateCartMutation]
  );

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) return;
    await clearCartMutation.mutateAsync();
  }, [isAuthenticated, clearCartMutation]);

  return {
    cart: cart || createEmptyCart(),
    cartItems,
    subtotal,
    itemCount,
    isLoading: cartLoading,
    isUpdating: updateCartMutation.isPending || clearCartMutation.isPending,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };
}
