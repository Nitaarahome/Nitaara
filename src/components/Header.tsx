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
    <header className="sticky top-0 z-40 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-[#E4E4E0]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand logo */}
        <a
          href="#top"
          aria-label="nitaara home"
          className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A2F]"
        >
          <img
            src={BRAND_LOGO_URL}
            alt="nitaara"
            referrerPolicy="no-referrer"
            className="h-11 aspect-[16/10] object-cover object-center rounded-sm border border-[#E4E4E0]"
          />
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52524D]"
        >
          <button
            type="button"
            onClick={() => handleCategoryNav('All')}
            className="hover:text-[#141413] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A2F]"
          >
            Collection
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Lighting')}
            className="hover:text-[#141413] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A2F]"
          >
            Lighting
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Ceramics & Stone')}
            className="hover:text-[#141413] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A2F]"
          >
            Ceramics
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Objects & Textiles')}
            className="hover:text-[#141413] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A2F]"
          >
            Objects
          </button>
          <button
            type="button"
            onClick={handleAdminNav}
            className="hover:text-[#141413] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A2F]"
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: 1 Primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag, ${bagCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] bg-[#1E3A2F] hover:bg-[#162C23] text-white text-sm font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2F]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#141413] hover:bg-[#EAEAE6] rounded-sm transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E4E4E0] bg-[#F7F7F5] px-5 py-4 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleCategoryNav('All')}
            className="text-left py-2.5 text-sm font-medium text-[#141413] hover:text-[#1E3A2F]"
          >
            Collection
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Lighting')}
            className="text-left py-2.5 text-sm font-medium text-[#141413] hover:text-[#1E3A2F]"
          >
            Lighting
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Ceramics & Stone')}
            className="text-left py-2.5 text-sm font-medium text-[#141413] hover:text-[#1E3A2F]"
          >
            Ceramics
          </button>
          <button
            type="button"
            onClick={() => handleCategoryNav('Objects & Textiles')}
            className="text-left py-2.5 text-sm font-medium text-[#141413] hover:text-[#1E3A2F]"
          >
            Objects
          </button>
          <button
            type="button"
            onClick={handleAdminNav}
            className="text-left py-2.5 text-sm font-medium text-[#1E3A2F]"
          >
            Admin Panel
          </button>
        </nav>
      )}
    </header>
  );
}
