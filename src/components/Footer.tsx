import { Check } from 'lucide-react';
import { useState } from 'react';
import {
  BRAND_LOGO_URL,
  WEBSITE_DOMAIN,
  type ProductCategory,
} from '../data/catalog';

interface FooterProps {
  onSelectCategory: (cat: 'All' | ProductCategory) => void;
  onOpenBag: () => void;
  onOpenAdmin: () => void;
}

export function Footer({ onSelectCategory, onOpenBag, onOpenAdmin }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleCategoryClick = (cat: 'All' | ProductCategory) => {
    onSelectCategory(cat);
    const el = document.getElementById('collection');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#F7F7F5] border-t border-[#E4E4E0] pt-14 pb-10">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E4E4E0]">
          {/* Brand Logo & Newsletter */}
          <div className="md:col-span-5 space-y-4">
            <img
              src={BRAND_LOGO_URL}
              alt="nitaara"
              referrerPolicy="no-referrer"
              className="h-14 aspect-[16/10] object-cover object-center rounded-sm border border-[#E4E4E0]"
            />
            <p className="text-sm text-[#52524D] leading-relaxed max-w-sm">
              Architectural home decor objects crafted in travertine, alabaster, raw stoneware, solid brass, and Belgian flax.
            </p>

            <div className="pt-2">
              <p className="text-xs font-medium text-[#141413] mb-2">
                Receive Atelier Edition Releases
              </p>
              {subscribed ? (
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1E3A2F] py-2">
                  <Check className="w-4 h-4" />
                  <span>You are subscribed to seasonal object dispatches.</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex max-w-sm gap-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    aria-label="Email address for atelier releases"
                    className="flex-1 px-3 py-2 min-h-[40px] bg-white border border-[#DCDCD6] rounded-sm text-sm text-[#141413] placeholder:text-[#787872] focus:outline-none focus:border-[#1E3A2F]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 min-h-[40px] bg-[#1E3A2F] hover:bg-[#162C23] text-white text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Join
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Column 1: Collections */}
          <div className="md:col-span-2 md:col-start-7">
            <h3 className="text-xs font-semibold text-[#141413] uppercase tracking-wide">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#52524D]">
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('All')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  All Objects
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('Lighting')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Lighting
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('Ceramics & Stone')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Ceramics &amp; Stone
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('Objects & Textiles')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Objects &amp; Textiles
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Client Care */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-[#141413] uppercase tracking-wide">
              Client Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#52524D]">
              <li>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Shopping Bag
                </button>
              </li>
              <li>
                <a href="#craftsmanship" className="hover:text-[#141413] transition-colors">
                  Material Care
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Store Admin
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Atelier */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-[#141413] uppercase tracking-wide">
              Atelier
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#52524D]">
              <li>{WEBSITE_DOMAIN}</li>
              <li>420 Mercer Street</li>
              <li>New York, NY 10013</li>
              <li className="pt-1 text-[#141413]">hello@{WEBSITE_DOMAIN}</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C5C57]">
          <p>© {new Date().getFullYear()} {WEBSITE_DOMAIN} — nitaara Home Atelier. All rights reserved.</p>
          <p>Insured parcel &amp; white-glove residential delivery</p>
        </div>
      </div>
    </footer>
  );
}
