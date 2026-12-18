import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Product, ProductCategory, ProductVariant } from '../data/catalog';
import { ProductCard } from './ProductCard';

export type CategoryFilter = 'All' | ProductCategory | 'Saved';
export type SortOption = 'featured' | 'price-asc' | 'price-desc';

interface CatalogSectionProps {
  products: Product[];
  categories: ProductCategory[];
  currencySymbol: '₹' | '$';
  activeCategory: CategoryFilter;
  onCategoryChange: (cat: CategoryFilter) => void;
  savedIds: string[];
  onToggleSave: (productId: string) => void;
  onOpenDetail: (product: Product, variant: ProductVariant) => void;
  onQuickAdd: (product: Product, variant: ProductVariant) => void;
}

export function CatalogSection({
  products,
  categories,
  currencySymbol,
  activeCategory,
  onCategoryChange,
  savedIds,
  onToggleSave,
  onOpenDetail,
  onQuickAdd,
}: CatalogSectionProps) {
  const tabCategories = useMemo<CategoryFilter[]>(
    () => ['All', ...categories, 'Saved'],
    [categories],
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = products.filter((item) => {
      if (activeCategory === 'Saved') {
        if (!savedIds.includes(item.id)) return false;
      } else if (activeCategory !== 'All' && item.category !== activeCategory) {
        return false;
      }

      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.material.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.room.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, activeCategory, savedIds, searchQuery, sortBy]);

  const handleResetFilters = () => {
    onCategoryChange('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <section id="collection" className="py-14 md:py-20 bg-[#FAF6EE]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5DCCB]">
          <div>
            <p className="text-xs font-medium text-[#9E7835] uppercase tracking-wider">
              Edition 04 · Residential Objects
            </p>
            <h2 className="mt-1.5 font-serif text-3xl md:text-4xl font-normal tracking-tight text-[#231E18]">
              The Curated Collection
            </h2>
          </div>
          <p className="text-sm text-[#5E5448] tabular-nums">
            Showing {filteredProducts.length} of {products.length} pieces
          </p>
        </div>

        {/* Interactive Filter, Search & Sort Toolbar */}
        <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Segmented Controls */}
          <div
            role="tablist"
            aria-label="Filter collection by category"
            className="flex items-center gap-1.5 p-1 bg-[#EFE6D6] border border-[#E5DCCB] rounded-sm overflow-x-auto"
          >
            {tabCategories.map((category) => {
              const isActive = activeCategory === category;
              const label =
                category === 'Saved' ? `Saved (${savedIds.length})` : category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onCategoryChange(category)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#FFFDF8] text-[#231E18] shadow-xs border border-[#DDD2BE]'
                      : 'text-[#5E5448] hover:text-[#231E18]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Search Input & Sort Select */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-[#7C7062] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search travertine, brass, lighting..."
                aria-label="Search home decor pieces"
                className="w-full pl-9 pr-8 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] placeholder:text-[#8E8272] focus:outline-none focus:border-[#9E7835]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#7C7062] hover:text-[#231E18] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="sort-select" className="text-xs text-[#7C7062] whitespace-nowrap">
                Sort
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] focus:outline-none focus:border-[#9E7835] cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* 3-Column Product Grid or Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 px-6 border border-[#E5DCCB] bg-[#FFFDF8] rounded-sm text-center">
            <p className="font-serif text-2xl text-[#231E18]">
              {activeCategory === 'Saved' && savedIds.length === 0
                ? 'Your saved list is currently empty.'
                : 'No pieces match your current filter.'}
            </p>
            <p className="mt-2 text-sm text-[#5E5448] max-w-md mx-auto">
              {activeCategory === 'Saved' && savedIds.length === 0
                ? 'Select the heart icon on any object in the collection to bookmark finishes for your space.'
                : 'Try clearing your search term or viewing all home decor categories.'}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 px-5 py-2.5 min-h-[42px] bg-[#241F19] hover:bg-[#15120E] text-white text-sm font-medium rounded-full transition-colors cursor-pointer"
            >
              View All Pieces
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-8 sm:gap-y-12">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currencySymbol={currencySymbol}
                isSaved={savedIds.includes(product.id)}
                onToggleSave={onToggleSave}
                onOpenDetail={onOpenDetail}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

