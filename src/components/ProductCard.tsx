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
      {/* Uniform 4:3 Image Stage */}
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
        className="relative aspect-[4/3] w-full bg-[#EFE6D6] border border-[#E5DCCB] overflow-hidden rounded-sm cursor-pointer transition-transform duration-200 ease-out group-hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E7835]"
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
          className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center bg-[#FFFDF8]/90 hover:bg-[#FFFDF8] border border-[#E5DCCB] text-[#231E18] rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E7835]"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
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
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] bg-[#241F19]/92 hover:bg-[#9E7835] text-white text-xs font-medium rounded-full transition-all duration-150 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 cursor-pointer whitespace-nowrap"
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Quick Add</span>
              </>
            )}
          </button>
        ) : (
          <span className="absolute bottom-3 right-3 px-3 py-1.5 bg-[#241F19]/85 text-white text-xs font-medium rounded-full whitespace-nowrap">
            Out of Stock
          </span>
        )}
      </div>

      {/* Clean Unboxed Metadata */}
      <div className="pt-3.5 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#7C7062]">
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

          <div className="mt-1.5 flex items-baseline justify-between gap-4">
            <h3 className="text-base font-semibold text-[#231E18] leading-snug">
              <button
                type="button"
                onClick={() => onOpenDetail(product, selectedVariant)}
                className="text-left hover:text-[#9E7835] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E7835]"
              >
                {product.name}
              </button>
            </h3>
            <span className="text-[15px] font-medium text-[#231E18] tabular-nums shrink-0">
              {currencySymbol}
              {effectivePrice}
            </span>
          </div>
        </div>

        {/* Minimalist Finish Selector */}
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2" role="group" aria-label={`Finishes for ${product.name}`}>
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
                  className={`w-5 h-5 rounded-full border transition-transform cursor-pointer flex items-center justify-center ${
                    active ? 'border-[#241F19] scale-105' : 'border-[#DDD2BE] hover:border-[#9E7835]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full block"
                    style={{ backgroundColor: variant.swatchHex }}
                  />
                </button>
              );
            })}
            <span className="text-xs text-[#7C7062] truncate max-w-[160px]">
              {selectedVariant.name}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
