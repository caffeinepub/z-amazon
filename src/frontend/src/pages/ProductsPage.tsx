import { useState, useMemo } from 'react';
import { useSearch } from '@tanstack/react-router';
import { useGetProducts, useGetCategories } from '../hooks/useQueries';
import ProductCard from '../components/products/ProductCard';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

type SortOption = 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

export default function ProductsPage() {
  const searchParams = useSearch({ strict: false }) as { category?: string };
  const { data: products = [], isLoading, error } = useGetProducts();
  const { data: categories = [] } = useGetCategories();
  
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.category || 'all');
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...products];

    // Filter by category
    if (selectedCategory !== 'all') {
      const categoryId = BigInt(selectedCategory);
      filtered = filtered.filter(p => p.categoryId === categoryId);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'price-asc':
          return Number(a.price) - Number(b.price);
        case 'price-desc':
          return Number(b.price) - Number(a.price);
        default:
          return 0;
      }
    });

    return filtered;
  }, [products, selectedCategory, sortBy]);

  if (error) {
    return <ErrorState message="Failed to load products" />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">All Products</h1>
        <p className="text-muted-foreground">Browse our complete collection</p>
      </div>

      {/* Filters and Sort */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.categoryId.toString()} value={cat.categoryId.toString()}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name-asc">Name (A-Z)</SelectItem>
            <SelectItem value="name-desc">Name (Z-A)</SelectItem>
            <SelectItem value="price-asc">Price (Low to High)</SelectItem>
            <SelectItem value="price-desc">Price (High to Low)</SelectItem>
          </SelectContent>
        </Select>

        {selectedCategory !== 'all' && (
          <Button variant="outline" onClick={() => setSelectedCategory('all')}>
            Clear Filters
          </Button>
        )}
      </div>

      {/* Products Grid */}
      {isLoading ? (
        <LoadingState />
      ) : filteredAndSortedProducts.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Try adjusting your filters or check back later for new products."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSortedProducts.map((product) => (
            <ProductCard key={product.productId.toString()} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
