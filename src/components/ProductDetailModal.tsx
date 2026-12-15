import { Check, Heart, Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product, ProductVariant } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  initialVariant: ProductVariant | null;
  currencySymbol: '₹' | '$';
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (productId: string) => void;
  onAddToBag: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  initialVariant,
  currencySymbol,
  isSaved,
  onClose,
  onToggleSave,
  onAddToBag,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(initialVariant);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(initialVariant ?? product.variants[0]);
      setQuantity(1);
      setAddedFeedback(false);
    }
  }, [product, initialVariant]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product || !selectedVariant) return null;

  const unitPrice = product.price + selectedVariant.priceDelta;

  const handleAdd = () => {
    if (!product.inStock) return;
    onAddToBag(product, selectedVariant, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231E18]/50 backdrop-blur-[2px] p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl h-full md:h-auto md:max-h-[90vh] bg-[#FAF6EE] border border-[#E5DCCB] rounded-none md:rounded-sm overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="sticky top-4 float-right mr-4 mt-4 z-10 w-10 h-10 flex items-center justify-center bg-[#FFFDF8] border border-[#DDD2BE] text-[#231E18] hover:bg-[#EFE6D6] rounded-sm transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Sticky Gallery */}
          <div className="lg:col-span-7 bg-[#F4ECDC] p-6 md:p-10 flex flex-col justify-between">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#EFE6D6] border border-[#E5DCCB]">
              <ProductVisual
                product={product}
                selectedVariantId={selectedVariant.id}
                imgClassName={!product.inStock ? 'opacity-75 grayscale-[20%]' : ''}
              />
            </div>

            <div className="mt-6 pt-5 border-t border-[#DDD2BE] grid grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-[#7C7062] block">Dimensions</span>
                <span className="mt-1 font-medium text-[#231E18] tabular-nums block">
                  {product.dimensions}
                </span>
              </div>
              <div>
                <span className="text-[#7C7062] block">Weight</span>
                <span className="mt-1 font-medium text-[#231E18] tabular-nums block">
                  {product.weight}
                </span>
              </div>
              <div>
                <span className="text-[#7C7062] block">Placement</span>
                <span className="mt-1 font-medium text-[#231E18] block">{product.room}</span>
              </div>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-5 p-6 md:p-10 flex flex-col justify-between bg-[#FAF6EE]">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9E7835] font-medium">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#7C7062] font-normal">{product.material}</span>
              </div>

              <h2
                id="pdp-title"
                className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#231E18]"
              >
                {product.name}
              </h2>

              <div className="mt-3 flex items-baseline gap-4">
                <span className="text-xl font-semibold text-[#231E18] tabular-nums">
                  {currencySymbol}
                  {unitPrice}
                </span>
                {product.inStock ? (
                  <span className="text-xs font-medium text-[#2E5D46]">
                    {product.availability} — Ships in 2 business days
                  </span>
                ) : (
                  <span className="text-xs font-medium text-[#8A3B2E]">
                    Out of Stock — Currently Unavailable
                  </span>
                )}
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#5E5448]">
                {product.description}
              </p>

              {/* Variant Selector */}
              <div className="mt-6 pt-6 border-t border-[#E5DCCB]">
                <span className="text-xs font-medium text-[#7C7062] block">
                  Finish: <span className="text-[#231E18]">{selectedVariant.name}</span>
                </span>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const active = selectedVariant.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`inline-flex items-center gap-2 px-3 py-2 min-h-[40px] border rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#241F19] bg-[#FFFDF8] text-[#231E18]'
                            : 'border-[#DDD2BE] bg-transparent text-[#5E5448] hover:border-[#9E7835]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: variant.swatchHex }}
                        />
                        <span>{variant.name}</span>
                        {variant.priceDelta > 0 && (
                          <span className="tabular-nums text-[#7C7062]">
                            +{currencySymbol}
                            {variant.priceDelta}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity + Primary Buy CTA */}
              <div className="mt-6 flex items-stretch gap-3">
                <div className="inline-flex items-center border border-[#DDD2BE] bg-[#FFFDF8] rounded-sm">
                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-11 flex items-center justify-center text-[#231E18] hover:bg-[#EFE6D6] disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-medium tabular-nums text-[#231E18]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-11 flex items-center justify-center text-[#231E18] hover:bg-[#EFE6D6] disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAdd}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#241F19] hover:bg-[#15120E] disabled:bg-[#D5C9B6] disabled:text-[#5E5448] text-white text-sm font-medium rounded-full transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {!product.inStock ? (
                    <span>Out of Stock</span>
                  ) : addedFeedback ? (
                    <>
                      <Check className="w-4 h-4 text-[#D8B467]" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <span className="tabular-nums">
                      Add to Bag — {currencySymbol}
                      {unitPrice * quantity}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSave(product.id)}
                  aria-label={isSaved ? 'Remove from saved' : 'Save piece'}
                  aria-pressed={isSaved}
                  className="w-11 h-11 flex items-center justify-center border border-[#DDD2BE] bg-[#FFFDF8] hover:border-[#241F19] rounded-sm transition-colors cursor-pointer shrink-0"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isSaved ? 'fill-[#9E7835] text-[#9E7835]' : 'text-[#5E5448]'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Craft & Care Notes */}
            <div className="mt-8 pt-6 border-t border-[#E5DCCB] space-y-4 text-xs leading-relaxed">
              <div>
                <h3 className="font-semibold text-[#231E18]">Craft &amp; Provenance</h3>
                <p className="mt-1 text-[#5E5448]">{product.craftNotes}</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#231E18]">Care Instructions</h3>
                <p className="mt-1 text-[#5E5448]">{product.careInstructions}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
