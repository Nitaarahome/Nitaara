import { Check, Instagram } from 'lucide-react';
import { useState } from 'react';
import {
  BRAND_LOGO_URL,
  type ProductCategory,
} from '../data/catalog';

interface FooterProps {
  categories: ProductCategory[];
  instagramUrl?: string;
  onSelectCategory: (cat: 'All' | ProductCategory) => void;
  onOpenBag: () => void;
  onOpenAdmin: () => void;
}

export function Footer({
  categories,
  instagramUrl,
  onSelectCategory,
  onOpenBag,
  onOpenAdmin,
}: FooterProps) {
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
    <footer className="bg-[#FAF6EE] border-t border-[#E5DCCB] pt-14 pb-10">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E5DCCB]">
          {/* Brand Logo & Newsletter */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={BRAND_LOGO_URL}
                alt="nitaara"
                referrerPolicy="no-referrer"
                className="h-14 aspect-[16/10] object-cover object-center rounded-sm border border-[#E5DCCB]"
              />
              <div>
                <p className="font-serif text-xl tracking-[0.12em] text-[#231E18]">NITAARA</p>
                <p className="text-[11px] font-medium tracking-[0.22em] text-[#9E7835]">
                  HOME DECOR
                </p>
              </div>
            </div>
            <p className="text-sm text-[#5E5448] leading-relaxed max-w-sm">
              Timeless home accents crafted with warmth and grace—handwoven throws, hammered brass, carved stone, and artisanal ceramics.
            </p>

            <div className="pt-2">
              <p className="text-xs font-medium text-[#231E18] mb-2">
                Receive Atelier Edition Releases
              </p>
              {subscribed ? (
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#2E5D46] py-2">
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
                    className="flex-1 px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] placeholder:text-[#8E8272] focus:outline-none focus:border-[#9E7835]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 min-h-[40px] bg-[#241F19] hover:bg-[#15120E] text-white text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Join
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Column 1: Collections */}
          <div className="md:col-span-2 md:col-start-7">
            <h3 className="text-xs font-semibold text-[#231E18] uppercase tracking-wide">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5E5448]">
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('All')}
                  className="hover:text-[#9E7835] transition-colors cursor-pointer"
                >
                  All Objects
                </button>
              </li>
              {categories.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(category)}
                    className="hover:text-[#9E7835] transition-colors cursor-pointer"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Client Care */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-[#231E18] uppercase tracking-wide">
              Client Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5E5448]">
              <li>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="hover:text-[#9E7835] transition-colors cursor-pointer"
                >
                  Shopping Bag
                </button>
              </li>
              <li>
                <a href="#craftsmanship" className="hover:text-[#9E7835] transition-colors">
                  Material Care
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hover:text-[#9E7835] transition-colors cursor-pointer"
                >
                  Store Admin
                </button>
              </li>
              {instagramUrl && (
                <li>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#9E7835] hover:text-[#231E18] font-medium transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Instagram</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Column 3: Atelier */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-[#231E18] uppercase tracking-wide">
              Atelier
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#5E5448]">
              <li>NITAARA Home Decor</li>
              <li>Pan-India Delivery</li>
              <li>Prepaid UPI Orders</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#7C7062]">
          <p>© {new Date().getFullYear()} NITAARA Home Decor. All rights reserved.</p>
          <p>Insured pan-India &amp; residential delivery</p>
        </div>
      </div>
    </footer>
  );
}
