import { Link, useNavigate } from '@tanstack/react-router';
import { useCart } from '../hooks/useCart';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import ProductImage from '../components/products/ProductImage';
import { Trash2, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';

export default function CartPage() {
  const navigate = useNavigate();
  const { identity, login } = useInternetIdentity();
  const { cartItems, subtotal, isLoading, isUpdating, updateQuantity, removeFromCart } = useCart();

  const handleQuantityChange = async (productId: bigint, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      await updateQuantity(productId, BigInt(newQuantity));
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemove = async (productId: bigint) => {
    try {
      await removeFromCart(productId);
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const handleCheckout = () => {
    if (!identity) {
      toast.error('Please log in to checkout');
      login();
      return;
    }
    navigate({ to: '/checkout' });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingState />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState
          title="Your cart is empty"
          description="Add some products to get started!"
          action={
            <Button asChild>
              <Link to="/products">
                <ShoppingBag className="mr-2 h-4 w-4" />
                Start Shopping
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.productId.toString()}
              className="flex gap-4 p-4 bg-card rounded-lg border"
            >
              <Link
                to="/products/$productId"
                params={{ productId: item.productId.toString() }}
                className="flex-shrink-0"
              >
                <div className="w-24 h-24 rounded-md overflow-hidden bg-muted">
                  <ProductImage
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to="/products/$productId"
                  params={{ productId: item.productId.toString() }}
                  className="font-semibold hover:text-primary transition-colors line-clamp-2"
                >
                  {item.product.name}
                </Link>
                <p className="text-lg font-bold text-primary mt-1">
                  ${(Number(item.product.price) / 100).toFixed(2)}
                </p>

                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleQuantityChange(item.productId, Number(item.quantity) - 1)}
                      disabled={isUpdating || Number(item.quantity) <= 1}
                    >
                      -
                    </Button>
                    <span className="w-8 text-center font-semibold">{item.quantity.toString()}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleQuantityChange(item.productId, Number(item.quantity) + 1)}
                      disabled={isUpdating}
                    >
                      +
                    </Button>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemove(item.productId)}
                    disabled={isUpdating}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Remove
                  </Button>
                </div>
              </div>

              <div className="text-right">
                <p className="font-bold">
                  ${((Number(item.product.price) * Number(item.quantity)) / 100).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-lg border p-6 sticky top-20">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">${(subtotal / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">Calculated at checkout</span>
              </div>
              <div className="border-t pt-3 flex justify-between">
                <span className="font-bold">Total</span>
                <span className="font-bold text-xl text-primary">
                  ${(subtotal / 100).toFixed(2)}
                </span>
              </div>
            </div>

            <Button className="w-full" size="lg" onClick={handleCheckout} disabled={isUpdating}>
              Proceed to Checkout
            </Button>

            <Button variant="outline" className="w-full mt-3" asChild>
              <Link to="/products">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
