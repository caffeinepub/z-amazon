import { useState, useMemo } from 'react';
import { useSearch } from '@tanstack/react-router';
import { useGetProducts } from '../hooks/useQueries';
import ProductCard from '../components/products/ProductCard';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function SearchPage() {
  const searchParams = useSearch({ strict: false }) as { q?: string };
  const { data: products = [], isLoading, error } = useGetProducts();
  const [searchQuery, setSearchQuery] = useState(searchParams.q || '');

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;

    const query = searchQuery.toLowerCase();
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
    );
  }, [products, searchQuery]);

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorState message="Failed to load products" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-6">Search Products</h1>
        
        <div className="relative max-w-2xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12 text-lg"
          />
        </div>

        {searchQuery && (
          <p className="mt-4 text-muted-foreground">
            {filteredProducts.length} result{filteredProducts.length !== 1 ? 's' : ''} for "{searchQuery}"
          </p>
        )}
      </div>

      {isLoading ? (
        <LoadingState />
      ) : !searchQuery.trim() ? (
        <EmptyState
          title="Start searching"
          description="Enter a product name or keyword to find what you're looking for."
        />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          title="No results found"
          description={`No products match "${searchQuery}". Try different keywords.`}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.productId.toString()} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
