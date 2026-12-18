import { onAuthStateChanged, type User } from 'firebase/auth';
import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CatalogSection, type CategoryFilter } from './components/CatalogSection';
import { CartDrawer, type BagItem, type OrderReceipt } from './components/CartDrawer';
import { CategoryShowcase } from './components/CategoryShowcase';
import { ConnectSocial } from './components/ConnectSocial';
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
import {
  addCategoryToCloud,
  auth,
  checkIsUserAdmin,
  deleteCategoryFromCloud,
  deleteProductFromCloud,
  publishCatalogSnapshotToCloud,
  saveProductToCloud,
  saveStoreSettingsToCloud,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeToCategories,
  subscribeToProducts,
  subscribeToStoreSettings,
  toggleProductStockInCloud,
} from './lib/firebase';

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

  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [hasCloudProducts, setHasCloudProducts] = useState(false);
  const [hasCloudCategories, setHasCloudCategories] = useState(false);
  const [hasCloudSettings, setHasCloudSettings] = useState(false);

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
          instagramUrl: parsed.instagramUrl || '',
        };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_UPI_SETTINGS;
  });

  // Track Firebase Auth readiness and admin role
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        setIsAdminUser(false);
        return;
      }
      void checkIsUserAdmin(user)
        .then((allowed) => setIsAdminUser(allowed))
        .catch(() => setIsAdminUser(false));
    });
    return unsubscribe;
  }, []);

  // Subscribe to public Firestore storefront collections so updates sync live to all visitors
  useEffect(() => {
    const unsubProducts = subscribeToProducts((cloudProducts) => {
      if (cloudProducts.length > 0) {
        setHasCloudProducts(true);
        setProducts(cloudProducts);
      } else {
        setHasCloudProducts(false);
      }
    });

    const unsubCategories = subscribeToCategories((cloudCategories) => {
      if (cloudCategories.length > 0) {
        setHasCloudCategories(true);
        setCategories(cloudCategories);
      } else {
        setHasCloudCategories(false);
      }
    });

    const unsubSettings = subscribeToStoreSettings((cloudSettings) => {
      if (cloudSettings) {
        setHasCloudSettings(true);
        setUpiSettings(cloudSettings);
      } else {
        setHasCloudSettings(false);
      }
    });

    return () => {
      unsubProducts();
      unsubCategories();
      unsubSettings();
    };
  }, []);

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

  const orderedCategories = useMemo(() => {
    const visible = categories.filter((c) => c.trim().toLowerCase() !== 'lighting');
    const isPaintedByMe = (c: string) => c.trim().toLowerCase() === 'painted by me';
    const pinned = visible.filter(isPaintedByMe);
    const rest = visible.filter((c) => !isPaintedByMe(c));
    return [...pinned, ...rest];
  }, [categories]);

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

  const handleAddProduct = async (newProduct: Product) => {
    const nextProducts = [newProduct, ...products];
    setProducts(nextProducts);
    if (!hasCloudProducts) {
      await publishCatalogSnapshotToCloud(nextProducts, categories, upiSettings);
    } else {
      await saveProductToCloud(newProduct);
    }
  };

  const handleUpdateProduct = async (updatedProduct: Product) => {
    const nextProducts = products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
    setProducts(nextProducts);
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
    if (!hasCloudProducts) {
      await publishCatalogSnapshotToCloud(nextProducts, categories, upiSettings);
    } else {
      await saveProductToCloud(updatedProduct);
    }
  };

  const handleToggleStock = async (productId: string) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    const nextProducts = products.map((p) =>
      p.id === productId ? { ...p, inStock: !p.inStock } : p,
    );
    setProducts(nextProducts);
    if (!hasCloudProducts) {
      await publishCatalogSnapshotToCloud(nextProducts, categories, upiSettings);
    } else {
      await toggleProductStockInCloud(target);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const nextProducts = products.filter((p) => p.id !== productId);
    setProducts(nextProducts);
    setBagItems((prev) => prev.filter((i) => i.productId !== productId));
    setSavedIds((prev) => prev.filter((id) => id !== productId));
    if (!hasCloudProducts) {
      await publishCatalogSnapshotToCloud(nextProducts, categories, upiSettings);
    } else {
      await deleteProductFromCloud(productId);
    }
  };

  const handleResetCatalog = async () => {
    setProducts(PRODUCTS);
    setCategories(DEFAULT_CATEGORIES);
    await publishCatalogSnapshotToCloud(PRODUCTS, DEFAULT_CATEGORIES, upiSettings);
  };

  const handleAddCategory = async (name: string) => {
    if (categories.some((c) => c.toLowerCase() === name.toLowerCase())) return;
    const nextCategories = [...categories, name];
    setCategories(nextCategories);
    if (!hasCloudCategories) {
      await publishCatalogSnapshotToCloud(products, nextCategories, upiSettings);
    } else {
      await addCategoryToCloud(name, nextCategories.length - 1);
    }
  };

  const handleDeleteCategory = async (name: string) => {
    const remaining = categories.filter((c) => c !== name);
    if (remaining.length === 0) return;
    const fallback = remaining[0];
    const affectedProducts = products.filter((p) => p.category === name);
    const nextProducts = products.map((p) =>
      p.category === name ? { ...p, category: fallback } : p,
    );
    setCategories(remaining);
    setProducts(nextProducts);
    if (activeCategory === name) {
      setActiveCategory('All');
    }
    if (!hasCloudCategories) {
      await publishCatalogSnapshotToCloud(nextProducts, remaining, upiSettings);
    } else {
      await deleteCategoryFromCloud(name, fallback, affectedProducts);
    }
  };

  const handleImportCatalog = async (imported: Product[]) => {
    const mergedCategories = [...categories];
    for (const item of imported) {
      if (
        item.category &&
        !mergedCategories.some((c) => c.toLowerCase() === item.category.toLowerCase())
      ) {
        mergedCategories.push(item.category);
      }
    }
    setProducts(imported);
    setCategories(mergedCategories);
    await publishCatalogSnapshotToCloud(imported, mergedCategories, upiSettings);
  };

  const handleSaveUpiSettings = async (settings: UpiSettings) => {
    setUpiSettings(settings);
    if (!hasCloudSettings && !hasCloudProducts) {
      await publishCatalogSnapshotToCloud(products, categories, settings);
    } else {
      await saveStoreSettingsToCloud(settings);
    }
  };

  const handlePublishCurrentToCloud = async () => {
    await publishCatalogSnapshotToCloud(products, categories, upiSettings);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#231E18]">
      {/* Slim dismissible announcement strip */}
      {showPromoBanner && (
        <div className="h-9 bg-[#241F19] text-[#FAF6EE] px-5 flex items-center justify-between text-xs">
          <span className="mx-auto truncate">
            Free shipping on orders {upiSettings.currencySymbol}
            {FREE_SHIPPING_THRESHOLD}+ · Prepaid UPI Only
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
        />

        <CategoryShowcase
          categories={orderedCategories}
          products={products}
          activeCategory={activeCategory}
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
            scrollToSection('collection');
          }}
        />

        <CatalogSection
          products={products}
          categories={orderedCategories}
          currencySymbol={upiSettings.currencySymbol}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          savedIds={savedIds}
          onToggleSave={handleToggleSave}
          onOpenDetail={(product, variant) => setDetailState({ product, variant })}
          onQuickAdd={(product, variant) => handleAddToBag(product, variant, 1)}
        />

        <ConnectSocial instagramUrl={upiSettings.instagramUrl} />
      </main>

      <Footer
        categories={orderedCategories}
        instagramUrl={upiSettings.instagramUrl}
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
        categories={orderedCategories}
        upiSettings={upiSettings}
        authReady={authReady}
        authUser={authUser}
        isAdminUser={isAdminUser}
        hasCloudCatalog={hasCloudProducts && hasCloudCategories}
        onSignIn={signInAdminWithGoogle}
        onSignOut={signOutAdmin}
        onPublishToCloud={handlePublishCurrentToCloud}
        onClose={() => setIsAdminOpen(false)}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onToggleStock={handleToggleStock}
        onDeleteProduct={handleDeleteProduct}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        onImportCatalog={handleImportCatalog}
        onResetCatalog={handleResetCatalog}
        onSaveUpiSettings={handleSaveUpiSettings}
      />
    </div>
  );
}
