import { useMemo } from 'react';
import type { Product, ProductCategory } from '../data/catalog';
import type { CategoryFilter } from './CatalogSection';
import { ProductVisual } from './ProductVisual';

interface CategoryShowcaseProps {
  categories: ProductCategory[];
  products: Product[];
  activeCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
}

export function CategoryShowcase({
  categories,
  products,
  activeCategory,
  onSelectCategory,
}: CategoryShowcaseProps) {
  const representativeByCategory = useMemo(() => {
    const map = new Map<string, Product>();
    for (const category of categories) {
      const match =
        products.find((p) => p.category === category && (p.imageUrl || p.svgStudioId)) ??
        products.find((p) => p.category === category);
      if (match) {
        map.set(category, match);
      }
    }
    return map;
  }, [categories, products]);

  if (categories.length === 0) return null;

  const useTwoRowScroll = categories.length > 4;

  return (
    <section
      id="categories"
      aria-label="Shop by category"
      className="bg-white border-b border-[#E5DCCB]/80 py-10 md:py-14"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div
          className={
            useTwoRowScroll
              ? 'grid grid-flow-col grid-rows-2 auto-cols-[27%] sm:auto-cols-[22.5%] lg:auto-cols-[21.5%] gap-x-4 gap-y-7 sm:gap-x-7 sm:gap-y-9 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:thin]'
              : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-7 sm:gap-x-8 sm:gap-y-9'
          }
        >
          {categories.map((category) => {
            const sample = representativeByCategory.get(category);
            const isSelected = activeCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(isSelected ? 'All' : category)}
                aria-pressed={isSelected}
                className="group flex flex-col items-center text-center snap-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E7835] rounded-md"
              >
                <div className="relative aspect-square w-full max-w-[180px] flex items-center justify-center p-2 sm:p-3">
                  {sample ? (
                    <ProductVisual
                      product={sample}
                      selectedVariantId={sample.variants[0]?.id}
                      className="rounded-md"
                      imgClassName={`mix-blend-multiply drop-shadow-[0_6px_12px_rgba(35,30,24,0.14)] transition-transform duration-200 ease-out group-hover:-translate-y-1 group-hover:scale-[1.03] ${
                        isSelected ? '-translate-y-0.5 scale-[1.02]' : ''
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center rounded-md bg-[#F6F1E6] text-[#9E7835] font-serif text-3xl select-none transition-transform duration-200 ease-out group-hover:-translate-y-1">
                      {category.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                <span
                  className={`mt-2 sm:mt-2.5 text-[13px] sm:text-[15px] font-semibold leading-snug tracking-[-0.01em] line-clamp-2 transition-colors ${
                    isSelected
                      ? 'text-[#9E7835] underline decoration-[#9E7835]/60 underline-offset-4'
                      : 'text-[#231E18] group-hover:text-[#9E7835]'
                  }`}
                >
                  {category}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
