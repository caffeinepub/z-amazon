import { useParams, Link } from '@tanstack/react-router';
import { useGetOrder, useGetProducts } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import ProductImage from '../components/products/ProductImage';
import { ArrowLeft, Package } from 'lucide-react';

export default function OrderDetailPage() {
  const { orderId } = useParams({ strict: false }) as { orderId: string };
  const orderIdBigInt = orderId ? BigInt(orderId) : undefined;
  
  const { data: order, isLoading, error } = useGetOrder(orderIdBigInt);
  const { data: products = [] } = useGetProducts();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingState />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorState message="Order not found" />
      </div>
    );
  }

  const orderDate = new Date(Number(order.timestamp) / 1_000_000);

  const orderItems = order.items
    .map((item) => {
      const product = products.find((p) => p.productId === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" className="mb-6" asChild>
        <Link to="/orders">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Orders
        </Link>
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-lg border p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Order #{order.orderId.toString()}</h1>
                <p className="text-muted-foreground">
                  Placed on {orderDate.toLocaleDateString()} at {orderDate.toLocaleTimeString()}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Order Status</h3>
                <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
                  Pending
                </span>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Shipping Information</h3>
                <div className="text-sm space-y-1">
                  <p className="font-medium">{order.shippingName}</p>
                  <p className="text-muted-foreground whitespace-pre-line">{order.shippingAddress}</p>
                  <p className="text-muted-foreground">{order.shippingPhone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-card rounded-lg border p-6">
            <h2 className="text-xl font-bold mb-4">Order Items</h2>
            <div className="space-y-4">
              {orderItems.map((item) => (
                <div key={item.productId.toString()} className="flex gap-4 pb-4 border-b last:border-0">
                  <Link
                    to="/products/$productId"
                    params={{ productId: item.productId.toString() }}
                    className="flex-shrink-0"
                  >
                    <div className="w-20 h-20 rounded bg-muted overflow-hidden">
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
                    <p className="text-sm text-muted-foreground mt-1">
                      Quantity: {item.quantity.toString()}
                    </p>
                    <p className="text-sm font-medium mt-1">
                      ${(Number(item.product.price) / 100).toFixed(2)} each
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold">
                      ${((Number(item.product.price) * Number(item.quantity)) / 100).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-lg border p-6 sticky top-20">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">${(Number(order.totalAmount) / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">Free</span>
              </div>
              <div className="border-t pt-3 flex justify-between">
                <span className="font-bold">Total</span>
                <span className="font-bold text-xl text-primary">
                  ${(Number(order.totalAmount) / 100).toFixed(2)}
                </span>
              </div>
            </div>

            <Button className="w-full mt-6" asChild>
              <Link to="/products">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
