import { Link } from '@tanstack/react-router';
import { useCart } from '../../hooks/useCart';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import ProductImage from './ProductImage';
import { ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '../../backend';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { identity, login } = useInternetIdentity();
  const { addToCart, isUpdating } = useCart();

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    
    if (!identity) {
      toast.error('Please log in to add items to cart');
      login();
      return;
    }

    try {
      await addToCart(product.productId, BigInt(1));
      toast.success('Added to cart!');
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <div className="group bg-card rounded-lg border overflow-hidden hover:shadow-warm transition-all">
      <Link to="/products/$productId" params={{ productId: product.productId.toString() }}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {product.isFeatured && (
            <Badge className="absolute top-2 right-2 bg-primary">Featured</Badge>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link
          to="/products/$productId"
          params={{ productId: product.productId.toString() }}
          className="block"
        >
          <h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors mb-2">
            {product.name}
          </h3>
        </Link>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{product.description}</p>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xl font-bold text-primary">
            ${(Number(product.price) / 100).toFixed(2)}
          </span>

          <Button
            size="sm"
            onClick={handleAddToCart}
            disabled={isUpdating}
            className="flex-shrink-0"
          >
            <ShoppingCart className="h-4 w-4 mr-1" />
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
