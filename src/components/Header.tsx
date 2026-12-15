import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { BRAND_LOGO_URL, type ProductCategory } from '../data/catalog';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
  onOpenAdmin: () => void;
  onSelectCategory: (cat: 'All' | ProductCategory) => void;
}

export function Header({
  bagCount,
  onOpenBag,
  onOpenAdmin,
  onSelectCategory,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCategoryNav = (cat: 'All' | ProductCategory) => {
    onSelectCategory(cat);
    setMobileOpen(false);
    const el = document.getElementById('collection');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAdminNav = () => {
    setMobileOpen(false);
    onOpenAdmin();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF6EE]/95 backdrop-blur-sm border-b border-[#E5DCCB]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand logo + NITAARA HOME DECOR wordmark */}
        <a
          href="#top"
          aria-label="nitaara home"
          className="flex items-center gap-3 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E7835]"
        >
          <img
            src={BRAND_LOGO_URL}
            alt="nitaara"
            referrerPolicy="no-referrer"
            className="h-10 aspect-[16/10] object-cover object-center rounded-sm border border-[#E5DCCB]"
          />
          <div className="leading-tight">
            <span className="font-serif text-lg md:text-xl font-medium tracking-[0.12em] text-[#231E18] block">
              NITAARA
            </span>
            <span className="text-[10px] font-medium tracking-[0.22em] text-[#9E7835] block">
              HOME DECOR
            </span>
          </div>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E5448]"
        >
          <button
            type="button"
            onClick={() => handleCategoryNav('All')}
            className="hover:text-[#231E18] hover:underline underline-offset-4 decoration-[#9E7835] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E7835]"
          >
            Collection
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Lighting')}
            className="hover:text-[#231E18] hover:underline underline-offset-4 decoration-[#9E7835] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E7835]"
          >
            Lighting
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Ceramics & Stone')}
            className="hover:text-[#231E18] hover:underline underline-offset-4 decoration-[#9E7835] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E7835]"
          >
            Ceramics
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Objects & Textiles')}
            className="hover:text-[#231E18] hover:underline underline-offset-4 decoration-[#9E7835] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E7835]"
          >
            Objects
          </button>
          <button
            type="button"
            onClick={handleAdminNav}
            className="hover:text-[#9E7835] hover:underline underline-offset-4 decoration-[#9E7835] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E7835]"
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: 1 Primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag, ${bagCount} items`}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] bg-[#FFFDF8] hover:bg-[#F3ECE0] border border-[#DDD2BE] text-[#231E18] text-sm font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E7835]"
          >
            <ShoppingBag className="w-4 h-4 text-[#5E5448] shrink-0" aria-hidden="true" />
            <span>Bag</span>
            <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#B28A42] text-white text-xs font-semibold tabular-nums">
              {bagCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#231E18] hover:bg-[#EFE6D6] rounded-sm transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E5DCCB] bg-[#FAF6EE] px-5 py-4 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleCategoryNav('All')}
            className="text-left py-2.5 text-sm font-medium text-[#231E18] hover:text-[#9E7835]"
          >
            Collection
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Lighting')}
            className="text-left py-2.5 text-sm font-medium text-[#231E18] hover:text-[#9E7835]"
          >
            Lighting
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Ceramics & Stone')}
            className="text-left py-2.5 text-sm font-medium text-[#231E18] hover:text-[#9E7835]"
          >
            Ceramics
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Objects & Textiles')}
            className="text-left py-2.5 text-sm font-medium text-[#231E18] hover:text-[#9E7835]"
          >
            Objects
          </button>
          <button
            type="button"
            onClick={handleAdminNav}
            className="text-left py-2.5 text-sm font-medium text-[#9E7835]"
          >
            Admin Panel
          </button>
        </nav>
      )}
    </header>
  );
}
