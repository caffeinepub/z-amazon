import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Package, FolderTree, Star } from 'lucide-react';

export default function AdminDashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link to="/admin/products">
          <div className="bg-card rounded-lg border p-6 hover:shadow-warm transition-all cursor-pointer group">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
              <Package className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-xl font-bold mb-2">Manage Products</h2>
            <p className="text-muted-foreground">
              Add, edit, and delete products from your catalog
            </p>
          </div>
        </Link>

        <Link to="/admin/categories">
          <div className="bg-card rounded-lg border p-6 hover:shadow-warm transition-all cursor-pointer group">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
              <FolderTree className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-xl font-bold mb-2">Manage Categories</h2>
            <p className="text-muted-foreground">
              Organize your products with categories
            </p>
          </div>
        </Link>

        <div className="bg-card rounded-lg border p-6 opacity-60">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
            <Star className="h-6 w-6 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold mb-2">Featured Products</h2>
          <p className="text-muted-foreground">
            Manage featured products in the product editor
          </p>
        </div>
      </div>

      <div className="mt-8">
        <Button variant="outline" asChild>
          <Link to="/">Back to Store</Link>
        </Button>
      </div>
    </div>
  );
}
