import { useParams, Link, useNavigate } from '@tanstack/react-router';
import { useGetProduct, useGetCategory } from '../hooks/useQueries';
import { useCart } from '../hooks/useCart';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import ProductImage from '../components/products/ProductImage';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

export default function ProductDetailPage() {
  const { productId } = useParams({ strict: false }) as { productId: string };
  const navigate = useNavigate();
  const { identity, login } = useInternetIdentity();
  const { addToCart, isUpdating } = useCart();
  const [quantity, setQuantity] = useState(1);

  const productIdBigInt = productId ? BigInt(productId) : undefined;
  const { data: product, isLoading, error } = useGetProduct(productIdBigInt);
  const { data: category } = useGetCategory(product?.categoryId);

  const handleAddToCart = async () => {
    if (!identity) {
      toast.error('Please log in to add items to cart');
      login();
      return;
    }

    if (!product) return;

    try {
      await addToCart(product.productId, BigInt(quantity));
      toast.success('Added to cart!');
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingState />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorState message="Product not found" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" className="mb-6" onClick={() => navigate({ to: '/products' })}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Products
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Product Image */}
        <div className="relative aspect-square rounded-lg overflow-hidden bg-muted">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {product.isFeatured && (
            <Badge className="absolute top-4 right-4 bg-primary">Featured</Badge>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            {category && (
              <Link
                to="/products"
                search={{ category: category.categoryId.toString() }}
                className="text-sm text-primary hover:underline"
              >
                {category.name}
              </Link>
            )}
            <h1 className="text-3xl md:text-4xl font-bold mt-2">{product.name}</h1>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-primary">
              ${(Number(product.price) / 100).toFixed(2)}
            </span>
          </div>

          <div className="prose prose-sm max-w-none">
            <p className="text-muted-foreground">{product.description}</p>
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center gap-4">
            <label className="font-semibold">Quantity:</label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                -
              </Button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(quantity + 1)}
                disabled={quantity >= 99}
              >
                +
              </Button>
            </div>
          </div>

          {/* Add to Cart */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              size="lg"
              className="flex-1"
              onClick={handleAddToCart}
              disabled={isUpdating}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              {isUpdating ? 'Adding...' : 'Add to Cart'}
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/cart">View Cart</Link>
            </Button>
          </div>

          {/* Product Details */}
          <div className="border-t pt-6 space-y-3">
            <h3 className="font-semibold text-lg">Product Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Product ID:</span>
                <p className="font-medium">{product.productId.toString()}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Category:</span>
                <p className="font-medium">{category?.name || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
