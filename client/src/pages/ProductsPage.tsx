import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, PackageSearch } from 'lucide-react';
import { fetchProducts } from '../services/productService';
import { PRODUCT_CATEGORIES, type Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, ErrorBanner, ProductGridSkeleton } from '../components/Feedback';
import { useDebounce } from '../hooks/useDebounce';
import { extractApiError } from '../utils/format';

type SortOption = 'popular' | 'price_asc' | 'price_desc' | 'rating' | 'newest';

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';
  const initialSort = (searchParams.get('sort') as SortOption) || 'popular';

  const [category, setCategory] = useState(initialCategory);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [sort, setSort] = useState<SortOption>(initialSort);
  const [inStockOnly, setInStockOnly] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(searchInput, 250);

  // Sync URL query params when navigating from Navbar/Footer links
  useEffect(() => {
    setCategory(searchParams.get('category') || 'All');
    setSearchInput(searchParams.get('search') || '');
    setSort((searchParams.get('sort') as SortOption) || 'popular');
  }, [searchParams]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchProducts({
        category,
        search: debouncedSearch,
        sort,
        inStock: inStockOnly,
        limit: 48,
      });
      setProducts(res.products);
      setTotal(res.meta?.total ?? res.products.length);
    } catch (err) {
      setError(extractApiError(err, 'Could not load products.'));
    } finally {
      setLoading(false);
    }
  }, [category, debouncedSearch, sort, inStockOnly]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const updateCategory = (nextCat: string) => {
    setCategory(nextCat);
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'All') next.delete('category');
    else next.set('category', nextCat);
    setSearchParams(next, { replace: true });
  };

  const updateSort = (nextSort: SortOption) => {
    setSort(nextSort);
    const next = new URLSearchParams(searchParams);
    if (nextSort === 'popular') next.delete('sort');
    else next.set('sort', nextSort);
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setCategory('All');
    setSearchInput('');
    setSort('popular');
    setInStockOnly(false);
    setSearchParams({}, { replace: true });
  };

  const allCategories = ['All', ...PRODUCT_CATEGORIES];
  const hasActiveFilters =
    category !== 'All' || Boolean(searchInput.trim()) || inStockOnly || sort !== 'popular';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4E2DC] pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#9A5B32] uppercase">
            KOVA Catalog
          </p>
          <h1 className="mt-1 text-3xl font-bold text-[#18181B] sm:text-4xl">
            {category === 'All' ? 'All Products' : category}
          </h1>
          <p className="mt-1.5 text-sm text-[#71717A]">
            {loading ? 'Updating catalog...' : `${total} product${total === 1 ? '' : 's'} available`}
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or SKU..."
              aria-label="Search products"
              className="w-full rounded-full border border-[#E4E2DC] bg-white py-2.5 pr-9 pl-10 text-sm text-[#18181B] outline-none transition placeholder:text-zinc-400 focus:border-[#18181B]"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                aria-label="Clear search query"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-zinc-500" />
            <select
              value={sort}
              onChange={(e) => updateSort(e.target.value as SortOption)}
              aria-label="Sort products"
              className="rounded-full border border-[#E4E2DC] bg-white px-4 py-2.5 text-sm font-medium text-[#18181B] outline-none transition focus:border-[#18181B]"
            >
              <option value="popular">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by category">
          {allCategories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'border border-[#E4E2DC] bg-white text-[#52525B] hover:border-zinc-400 hover:text-[#18181B]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#52525B]">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 accent-[#18181B]"
            />
            In stock only
          </label>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-[#9A5B32] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="mt-8">
        {error ? (
          <ErrorBanner message={error} onRetry={loadProducts} />
        ) : loading ? (
          <ProductGridSkeleton count={8} />
        ) : products.length === 0 ? (
          <EmptyState
            icon={<PackageSearch className="h-6 w-6" />}
            title="No matching products"
            description="Try adjusting your search keywords or selecting a different category."
            action={
              <button
                type="button"
                onClick={clearAllFilters}
                className="rounded-full bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#27272A]"
              >
                Clear All Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

