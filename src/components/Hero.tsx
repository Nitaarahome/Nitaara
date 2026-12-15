import { ArrowRight } from 'lucide-react';
import {
  BRAND_LOGO_URL,
  FREE_SHIPPING_THRESHOLD,
  HERO_IMAGE_URL,
} from '../data/catalog';

interface HeroProps {
  currencySymbol: '₹' | '$';
  onExplore: () => void;
  onViewCraft: () => void;
}

export function Hero({ currencySymbol, onExplore, onViewCraft }: HeroProps) {
  return (
    <section
      id="top"
      className="border-b border-[#E5DCCB] bg-gradient-to-b from-[#F4ECDC] via-[#FAF6EE] to-[#FAF6EE]"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 pt-8 pb-12 md:pt-14 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Editorial Lead */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#FFFDF8]/90 border border-[#DDD2BE] rounded-full text-xs font-medium text-[#5E5448] mb-5">
                <span className="w-2 h-2 rounded-full bg-[#2E5D46]" aria-hidden="true" />
                <span>Curated Living Spaces · Pan-India Delivery</span>
              </div>

              <h1 className="font-serif text-[clamp(2.5rem,4.5vw,4rem)] leading-[1.06] font-semibold tracking-tight text-[#231E18] text-balance max-w-xl">
                Timeless home accents crafted with{' '}
                <span className="italic font-medium text-[#9E7835]">warmth &amp; grace.</span>
              </h1>

              <p className="mt-5 text-[15px] md:text-base leading-relaxed text-[#5E5448] max-w-lg">
                Explore Nitaara&apos;s handwoven throws, sculpted travertine bowls, hammered brass accents, alabaster lighting, and artisanal ceramic showpieces.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onExplore}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[46px] bg-[#241F19] hover:bg-[#15120E] text-white text-sm font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E7835]"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onViewCraft}
                  className="py-2.5 text-sm font-medium text-[#231E18] hover:text-[#9E7835] underline underline-offset-4 decoration-[#DDD2BE] hover:decoration-[#9E7835] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Material Provenance
                </button>
              </div>

              <p className="text-xs text-[#7C7062] tabular-nums">
                Free shipping on orders {currencySymbol}
                {FREE_SHIPPING_THRESHOLD}+ · Prepaid UPI Only
              </p>
            </div>
          </div>

          {/* Warm Living Crest & Architectural Interior Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#FFFDF8] border border-[#E5DCCB] rounded-2xl p-4 sm:p-5 shadow-xs space-y-5">
              <div className="relative w-full aspect-[16/10] bg-[#EFE6D6] overflow-hidden rounded-xl border border-[#E5DCCB]">
                <img
                  src={HERO_IMAGE_URL}
                  alt="Sunlit architectural living room styled with nitaara travertine coffee table, fluted ceramic vessel, and brushed brass lamp"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="px-2 pb-1 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                <img
                  src={BRAND_LOGO_URL}
                  alt="nitaara crest"
                  referrerPolicy="no-referrer"
                  className="w-24 aspect-[16/10] object-cover object-center rounded-lg border border-[#E5DCCB] shrink-0"
                />
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#231E18]">
                    Handcrafted for Warm Living
                  </h2>
                  <p className="mt-1 text-xs md:text-sm leading-relaxed text-[#5E5448]">
                    Artisanal textures and warm metallic finishes curated for cozy corners and festive tables.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column specification strip */}
        <div className="mt-10 pt-6 border-t border-[#E5DCCB] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-[#9E7835]">Natural Materials</p>
            <p className="mt-1 text-sm font-medium text-[#231E18]">Travertine, Brass &amp; Alabaster</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#9E7835]">Small-Batch Editions</p>
            <p className="mt-1 text-sm font-medium text-[#231E18]">Numbered Kiln &amp; Foundry Runs</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#9E7835]">Complimentary Delivery</p>
            <p className="mt-1 text-sm font-medium text-[#231E18] tabular-nums">
              Orders Above {currencySymbol}
              {FREE_SHIPPING_THRESHOLD}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#9E7835]">Verified Payment</p>
            <p className="mt-1 text-sm font-medium text-[#231E18]">Prepaid UPI &amp; WhatsApp Receipt</p>
          </div>
        </div>
      </div>
    </section>
  );
}
