import { Link } from '@tanstack/react-router';
import { useGetUserOrders } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { Package, ChevronRight } from 'lucide-react';

export default function OrdersPage() {
  const { data: orders = [], isLoading, error } = useGetUserOrders();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingState />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorState message="Failed to load orders" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState
          title="No orders yet"
          description="Start shopping to see your orders here!"
          action={
            <Button asChild>
              <Link to="/products">Start Shopping</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-8">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => {
          const orderDate = new Date(Number(order.timestamp) / 1_000_000);
          
          return (
            <Link
              key={order.orderId.toString()}
              to="/orders/$orderId"
              params={{ orderId: order.orderId.toString() }}
              className="block"
            >
              <div className="bg-card rounded-lg border p-6 hover:shadow-warm transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-4 flex-1">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Package className="h-6 w-6 text-primary" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold">Order #{order.orderId.toString()}</h3>
                        <span className="text-sm px-2 py-1 rounded-full bg-primary/10 text-primary">
                          Pending
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground mb-2">
                        Placed on {orderDate.toLocaleDateString()} at {orderDate.toLocaleTimeString()}
                      </p>

                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-muted-foreground">
                          {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                        </span>
                        <span className="font-bold text-primary">
                          ${(Number(order.totalAmount) / 100).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
