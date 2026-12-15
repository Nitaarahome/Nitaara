import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CatalogSection, type CategoryFilter } from './components/CatalogSection';
import { CartDrawer, type BagItem, type OrderReceipt } from './components/CartDrawer';
import { CraftStory } from './components/CraftStory';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductDetailModal } from './components/ProductDetailModal';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_UPI_SETTINGS,
  FREE_SHIPPING_THRESHOLD,
  PRODUCTS,
  type Product,
  type ProductCategory,
  type ProductVariant,
  type UpiSettings,
} from './data/catalog';

const CATALOG_STORAGE_KEY = 'nitaara_catalog_v1';
const CATEGORIES_STORAGE_KEY = 'nitaara_categories_v1';
const BAG_STORAGE_KEY = 'nitaara_bag_v1';
const SAVED_STORAGE_KEY = 'nitaara_saved_v1';
const ORDER_STORAGE_KEY = 'nitaara_last_order_v1';
const UPI_STORAGE_KEY = 'nitaara_upi_settings_v1';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Product[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p) => ({
            ...p,
            inStock: p.inStock !== undefined ? p.inStock : true,
          }));
        }
      }
    } catch {
      // Fall back to default catalog
    }
    return PRODUCTS;
  });

  const [categories, setCategories] = useState<ProductCategory[]>(() => {
    try {
      const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter((c): c is string => typeof c === 'string' && c.trim().length > 0);
        }
      }
    } catch {
      // Fall back to default categories
    }
    return DEFAULT_CATEGORIES;
  });

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [showPromoBanner, setShowPromoBanner] = useState(true);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const [detailState, setDetailState] = useState<{
    product: Product;
    variant: ProductVariant;
  } | null>(null);

  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BagItem[]) : [];
    } catch {
      return [];
    }
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [lastOrder, setLastOrder] = useState<OrderReceipt | null>(() => {
    try {
      const raw = localStorage.getItem(ORDER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as OrderReceipt) : null;
    } catch {
      return null;
    }
  });

  const [upiSettings, setUpiSettings] = useState<UpiSettings>(() => {
    try {
      const raw = localStorage.getItem(UPI_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UpiSettings>;
        return {
          upiId: parsed.upiId || DEFAULT_UPI_SETTINGS.upiId,
          payeeName: parsed.payeeName || DEFAULT_UPI_SETTINGS.payeeName,
          currencySymbol: parsed.currencySymbol === '$' ? '$' : '₹',
          whatsappNumber: parsed.whatsappNumber || DEFAULT_UPI_SETTINGS.whatsappNumber,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_UPI_SETTINGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    } catch {
      // Ignore storage quota errors
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(UPI_STORAGE_KEY, JSON.stringify(upiSettings));
    } catch {
      // Ignore storage quota errors
    }
  }, [upiSettings]);

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleToggleSave = (productId: string) => {
    setSavedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  };

  const handleAddToBag = (product: Product, variant: ProductVariant, quantity = 1) => {
    if (!product.inStock) return;
    const key = `${product.id}::${variant.id}`;
    const unitPrice = product.price + variant.priceDelta;

    setBagItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(20, i.quantity + quantity) } : i,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          variantId: variant.id,
          variantName: variant.name,
          name: product.name,
          unitPrice,
          quantity,
        },
      ];
    });
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handlePlaceOrder = (receipt: OrderReceipt) => {
    setLastOrder(receipt);
    setBagItems([]);
    try {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(receipt));
    } catch {
      // Ignore storage errors
    }
  };

  const handleAddProduct = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)),
    );
    setDetailState((prev) =>
      prev && prev.product.id === updatedProduct.id
        ? {
            product: updatedProduct,
            variant:
              updatedProduct.variants.find((v) => v.id === prev.variant.id) ??
              updatedProduct.variants[0],
          }
        : prev,
    );
  };

  const handleToggleStock = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, inStock: !p.inStock } : p)),
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setBagItems((prev) => prev.filter((i) => i.productId !== productId));
    setSavedIds((prev) => prev.filter((id) => id !== productId));
  };

  const handleResetCatalog = () => {
    setProducts(PRODUCTS);
  };

  const handleAddCategory = (name: string) => {
    setCategories((prev) =>
      prev.some((c) => c.toLowerCase() === name.toLowerCase()) ? prev : [...prev, name],
    );
  };

  const handleDeleteCategory = (name: string) => {
    const remaining = categories.filter((c) => c !== name);
    if (remaining.length === 0) return;
    const fallback = remaining[0];
    setCategories(remaining);
    setProducts((prev) =>
      prev.map((p) => (p.category === name ? { ...p, category: fallback } : p)),
    );
    if (activeCategory === name) {
      setActiveCategory('All');
    }
  };

  const handleImportCatalog = (imported: Product[]) => {
    setProducts(imported);
    setCategories((prev) => {
      const merged = [...prev];
      for (const item of imported) {
        if (item.category && !merged.some((c) => c.toLowerCase() === item.category.toLowerCase())) {
          merged.push(item.category);
        }
      }
      return merged;
    });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#141413]">
      {/* Slim dismissible announcement strip */}
      {showPromoBanner && (
        <div className="h-9 bg-[#1E3A2F] text-white px-5 flex items-center justify-between text-xs">
          <span className="mx-auto truncate">
            Complimentary carbon-neutral delivery on orders over {upiSettings.currencySymbol}
            {FREE_SHIPPING_THRESHOLD} · UPI accepted at nitaara.com
          </span>
          <button
            type="button"
            onClick={() => setShowPromoBanner(false)}
            aria-label="Dismiss announcement"
            className="p-1 text-white/80 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <Header
        bagCount={bagCount}
        onOpenBag={() => setIsBagOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onSelectCategory={(cat) => setActiveCategory(cat)}
      />

      <main className="flex-1">
        <Hero
          currencySymbol={upiSettings.currencySymbol}
          onExplore={() => scrollToSection('collection')}
          onViewCraft={() => scrollToSection('craftsmanship')}
        />

        <CatalogSection
          products={products}
          categories={categories}
          currencySymbol={upiSettings.currencySymbol}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          savedIds={savedIds}
          onToggleSave={handleToggleSave}
          onOpenDetail={(product, variant) => setDetailState({ product, variant })}
          onQuickAdd={(product, variant) => handleAddToBag(product, variant, 1)}
        />

        <CraftStory />
      </main>

      <Footer
        categories={categories}
        onSelectCategory={(cat) => setActiveCategory(cat)}
        onOpenBag={() => setIsBagOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      <ProductDetailModal
        product={detailState?.product ?? null}
        initialVariant={detailState?.variant ?? null}
        currencySymbol={upiSettings.currencySymbol}
        isSaved={detailState ? savedIds.includes(detailState.product.id) : false}
        onClose={() => setDetailState(null)}
        onToggleSave={handleToggleSave}
        onAddToBag={handleAddToBag}
      />

      <CartDrawer
        isOpen={isBagOpen}
        products={products}
        items={bagItems}
        lastOrder={lastOrder}
        upiSettings={upiSettings}
        onClose={() => setIsBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />

      <AdminPanel
        isOpen={isAdminOpen}
        products={products}
        categories={categories}
        upiSettings={upiSettings}
        onClose={() => setIsAdminOpen(false)}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onToggleStock={handleToggleStock}
        onDeleteProduct={handleDeleteProduct}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        onImportCatalog={handleImportCatalog}
        onResetCatalog={handleResetCatalog}
        onSaveUpiSettings={(settings) => setUpiSettings(settings)}
      />
    </div>
  );
}
