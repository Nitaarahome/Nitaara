import { Check, Heart, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product, ProductVariant } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  currencySymbol: '₹' | '$';
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onOpenDetail: (product: Product, variant: ProductVariant) => void;
  onQuickAdd: (product: Product, variant: ProductVariant) => void;
}

export function ProductCard({
  product,
  currencySymbol,
  isSaved,
  onToggleSave,
  onOpenDetail,
  onQuickAdd,
}: ProductCardProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(product.variants[0]);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setSelectedVariant((prev) => {
      const match = product.variants.find((v) => v.id === prev.id);
      return match ?? product.variants[0];
    });
  }, [product.variants]);

  const effectivePrice = product.price + selectedVariant.priceDelta;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;
    onQuickAdd(product, selectedVariant);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSave(product.id);
  };

  return (
    <article className="group flex flex-col">
      {/* Framed Thumbnail Image Stage */}
      <div
        onClick={() => onOpenDetail(product, selectedVariant)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetail(product, selectedVariant);
          }
        }}
        aria-label={`View details for ${product.name}`}
        className="relative aspect-[4/3] w-full bg-[#FFFDF8] border border-[#E5DCCB] p-1.5 overflow-hidden rounded-sm cursor-pointer transition-transform duration-200 ease-out group-hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E7835]"
      >
        <ProductVisual
          product={product}
          selectedVariantId={selectedVariant.id}
          imgClassName={`transition-transform duration-300 ease-out group-hover:scale-[1.02] ${
            !product.inStock ? 'opacity-70 grayscale-[25%]' : ''
          }`}
        />

        {/* Top-right Save to Wishlist button */}
        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={isSaved ? `Remove ${product.name} from saved items` : `Save ${product.name}`}
          aria-pressed={isSaved}
          className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-[#FFFDF8]/90 hover:bg-[#FFFDF8] border border-[#E5DCCB] text-[#231E18] rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E7835]"
        >
          <Heart
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
              isSaved ? 'fill-[#9E7835] text-[#9E7835]' : 'text-[#5E5448]'
            }`}
            aria-hidden="true"
          />
        </button>

        {/* Bottom-right Quick Add or Out of Stock */}
        {product.inStock ? (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to bag`}
            className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 min-h-[32px] sm:px-3.5 sm:py-2 sm:min-h-[40px] bg-[#241F19]/92 hover:bg-[#9E7835] text-white text-[11px] sm:text-xs font-medium rounded-full transition-all duration-150 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 cursor-pointer whitespace-nowrap"
          >
            {justAdded ? (
              <>
                <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                <span>Quick Add</span>
              </>
            )}
          </button>
        ) : (
          <span className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-[#241F19]/85 text-white text-[11px] sm:text-xs font-medium rounded-full whitespace-nowrap">
            Out of Stock
          </span>
        )}
      </div>

      {/* Clean Unboxed Metadata */}
      <div className="pt-2.5 sm:pt-3.5 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#7C7062]">
            <span className="truncate">
              {product.category} · {product.material}
            </span>
            {!product.inStock ? (
              <span className="shrink-0 text-[#8A3B2E] font-medium">Out of Stock</span>
            ) : (
              product.availability === 'Limited Run' && (
                <span className="shrink-0 text-[#9E7835] font-medium">Limited Run</span>
              )
            )}
          </div>

          <div className="mt-1 sm:mt-1.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5 sm:gap-4">
            <h3 className="text-sm sm:text-base font-semibold text-[#231E18] leading-snug">
              <button
                type="button"
                onClick={() => onOpenDetail(product, selectedVariant)}
                className="text-left hover:text-[#9E7835] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E7835]"
              >
                {product.name}
              </button>
            </h3>
            <span className="text-sm sm:text-[15px] font-medium text-[#231E18] tabular-nums shrink-0">
              {currencySymbol}
              {effectivePrice}
            </span>
          </div>
        </div>

        {/* Minimalist Finish Selector */}
        <div className="mt-2 sm:mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0" role="group" aria-label={`Finishes for ${product.name}`}>
            {product.variants.map((variant) => {
              const active = selectedVariant.id === variant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  title={variant.name}
                  aria-label={`Select finish ${variant.name}`}
                  aria-pressed={active}
                  className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border transition-transform cursor-pointer flex items-center justify-center shrink-0 ${
                    active ? 'border-[#241F19] scale-105' : 'border-[#DDD2BE] hover:border-[#9E7835]'
                  }`}
                >
                  <span
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full block"
                    style={{ backgroundColor: variant.swatchHex }}
                  />
                </button>
              );
            })}
            <span className="text-[11px] sm:text-xs text-[#7C7062] truncate max-w-[120px] sm:max-w-[160px]">
              {selectedVariant.name}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

