import { ArrowRight } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, HERO_IMAGE_URL, WEBSITE_DOMAIN } from '../data/catalog';

interface HeroProps {
  currencySymbol: '₹' | '$';
  onExplore: () => void;
  onViewCraft: () => void;
}

export function Hero({ currencySymbol, onExplore, onViewCraft }: HeroProps) {
  return (
    <section id="top" className="border-b border-[#E4E4E0] bg-[#F7F7F5]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 pt-8 pb-10 md:pt-12 md:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial Lead */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-4">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#5C5C57] mb-4">
                {WEBSITE_DOMAIN} · Curated Home Objects
              </p>
              <h1 className="font-serif text-[clamp(2.35rem,4vw,3.75rem)] leading-[1.06] font-normal tracking-tight text-[#141413] text-balance max-w-xl">
                Architectural warmth for quiet interiors.
              </h1>
              <p className="mt-5 text-[15px] md:text-base leading-relaxed text-[#52524D] max-w-md">
                Sculpted Roman travertine vessels, hand-turned Spanish alabaster lighting, kiln-fired stoneware, and unbleached Belgian flax crafted for enduring residential spaces.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] bg-[#1E3A2F] hover:bg-[#162C23] text-white text-sm font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2F]"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onViewCraft}
                className="py-2.5 text-sm font-medium text-[#141413] hover:text-[#1E3A2F] underline underline-offset-4 decoration-[#C9C9C2] hover:decoration-[#1E3A2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Material Provenance
              </button>
            </div>
          </div>

          {/* Focal 16:9 Architectural Photography */}
          <div className="lg:col-span-7">
            <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full min-h-[300px] lg:min-h-[440px] bg-[#EAEAE6] overflow-hidden rounded-sm">
              <img
                src={HERO_IMAGE_URL}
                alt="Sunlit architectural living room styled with nitaara travertine coffee table, fluted ceramic vessel, and brushed brass lamp"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column specification strip */}
        <div className="mt-10 pt-6 border-t border-[#E4E4E0] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-[#5C5C57]">Natural Materials</p>
            <p className="mt-1 text-sm font-medium text-[#141413]">Tivoli Travertine &amp; Alabaster</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5C5C57]">Small-Batch Editions</p>
            <p className="mt-1 text-sm font-medium text-[#141413]">Numbered Kiln &amp; Foundry Runs</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5C5C57]">Complimentary Delivery</p>
            <p className="mt-1 text-sm font-medium text-[#141413] tabular-nums">
              Orders Above {currencySymbol}
              {FREE_SHIPPING_THRESHOLD}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5C5C57]">Home Trial</p>
            <p className="mt-1 text-sm font-medium text-[#141413] tabular-nums">14-Day Insured Returns</p>
          </div>
        </div>
      </div>
    </section>
  );
}
