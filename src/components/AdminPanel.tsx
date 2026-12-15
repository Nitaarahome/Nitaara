import type { User } from 'firebase/auth';
import {
  ArrowUpRight,
  Check,
  CloudUpload,
  Download,
  Instagram,
  Lock,
  LogOut,
  Pencil,
  Plus,
  QrCode,
  RotateCcw,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Product, ProductCategory, UpiSettings } from '../data/catalog';
import { normalizeInstagramUrl, PRIMARY_OWNER_EMAIL } from '../lib/firebase';
import { ProductVisual } from './ProductVisual';

interface AdminPanelProps {
  isOpen: boolean;
  products: Product[];
  categories: ProductCategory[];
  upiSettings: UpiSettings;
  authReady: boolean;
  authUser: User | null;
  isAdminUser: boolean;
  hasCloudCatalog: boolean;
  onSignIn: () => Promise<User>;
  onSignOut: () => Promise<void>;
  onPublishToCloud: () => Promise<void>;
  onClose: () => void;
  onAddProduct: (product: Product) => Promise<void>;
  onUpdateProduct: (product: Product) => Promise<void>;
  onToggleStock: (productId: string) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onAddCategory: (category: string) => Promise<void>;
  onDeleteCategory: (category: string) => Promise<void>;
  onImportCatalog: (products: Product[]) => Promise<void>;
  onResetCatalog: () => Promise<void>;
  onSaveUpiSettings: (settings: UpiSettings) => Promise<void>;
}

interface FormState {
  name: string;
  category: ProductCategory;
  material: string;
  price: string;
  inStock: boolean;
  availability: 'In Stock' | 'Limited Run';
  dimensions: string;
  weight: string;
  room: string;
  imageUrl: string;
  description: string;
  craftNotes: string;
  careInstructions: string;
  finishName: string;
  finishHex: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  category: 'Ceramics & Stone',
  material: '',
  price: '',
  inStock: true,
  availability: 'In Stock',
  dimensions: '',
  weight: '',
  room: 'Living Room',
  imageUrl: '',
  description: '',
  craftNotes: '',
  careInstructions: '',
  finishName: 'Natural Finish',
  finishHex: '#C9C0B1',
};

function resizeImageToDataUrl(file: File, maxDim = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const encode = (dim: number, quality: number) => {
          const scale = Math.min(1, dim / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return null;
          ctx.drawImage(img, 0, 0, width, height);
          return canvas.toDataURL('image/jpeg', quality);
        };

        let result = encode(maxDim, 0.72);
        if (result && result.length > 260000) {
          result = encode(480, 0.6);
        }
        if (!result) {
          reject(new Error('Could not process image'));
          return;
        }
        resolve(result);
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function AdminPanel({
  isOpen,
  products,
  categories,
  upiSettings,
  authReady,
  authUser,
  isAdminUser,
  hasCloudCatalog,
  onSignIn,
  onSignOut,
  onPublishToCloud,
  onClose,
  onAddProduct,
  onUpdateProduct,
  onToggleStock,
  onDeleteProduct,
  onAddCategory,
  onDeleteCategory,
  onImportCatalog,
  onResetCatalog,
  onSaveUpiSettings,
}: AdminPanelProps) {
  const [authError, setAuthError] = useState('');
  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [cloudError, setCloudError] = useState('');

  const [showUpiSetup, setShowUpiSetup] = useState(false);
  const [upiDraft, setUpiDraft] = useState<UpiSettings>(upiSettings);
  const [instagramDraft, setInstagramDraft] = useState(upiSettings.instagramUrl ?? '');
  const [instagramError, setInstagramError] = useState('');

  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [confirmDeleteCat, setConfirmDeleteCat] = useState<string | null>(null);
  const [showInlineNewCat, setShowInlineNewCat] = useState(false);
  const [inlineNewCatInput, setInlineNewCatInput] = useState('');

  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setAuthError('');
    setCloudError('');
    setInstagramError('');
    setStatusMessage('');
    setUpiDraft(upiSettings);
    setInstagramDraft(upiSettings.instagramUrl ?? '');
  }, [isOpen, upiSettings]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const inStockCount = products.filter((p) => p.inStock).length;
  const outOfStockCount = products.length - inStockCount;

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(''), 2800);
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setIsAuthBusy(true);
    try {
      await onSignIn();
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code?: unknown }).code) : '';
      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Add "${window.location.hostname}" under Firebase Console → Authentication → Settings → Authorized domains to sign in from this domain.`,
        );
      } else {
        setAuthError('Google sign-in was cancelled or blocked. Please allow popups and try again.');
      }
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setIsAuthBusy(true);
    try {
      await onSignOut();
      setMode('list');
    } finally {
      setIsAuthBusy(false);
    }
  };

  const runCloudTask = async (task: () => Promise<void>, successMessage?: string) => {
    setCloudError('');
    setIsSaving(true);
    try {
      await task();
      if (successMessage) flashStatus(successMessage);
      return true;
    } catch (err) {
      setCloudError(
        err instanceof Error && err.message
          ? 'Could not sync changes to Firebase. Please check your connection and permissions.'
          : 'Could not sync changes to Firebase.',
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const validateCategoryName = (rawName: string): string | null => {
    const cleaned = rawName.trim().replace(/\s+/g, ' ');
    if (!cleaned) {
      setCategoryError('Please enter a category name.');
      return null;
    }
    if (cleaned.toLowerCase() === 'all' || cleaned.toLowerCase() === 'saved') {
      setCategoryError('"All" and "Saved" are reserved storefront tabs.');
      return null;
    }
    if (categories.some((c) => c.toLowerCase() === cleaned.toLowerCase())) {
      setCategoryError(`"${cleaned}" already exists.`);
      return null;
    }
    setCategoryError('');
    return cleaned;
  };

  const handleAddCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = validateCategoryName(newCategoryInput);
    if (!cleaned) return;
    const ok = await runCloudTask(
      () => onAddCategory(cleaned),
      `Added category "${cleaned}" live to storefront.`,
    );
    if (ok) {
      setNewCategoryInput('');
    }
  };

  const handleSaveInstagramSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = instagramDraft.trim();
    const normalized = raw ? normalizeInstagramUrl(raw) : '';
    if (raw && !normalized) {
      setInstagramError('Please enter a valid Instagram profile link or @handle.');
      return;
    }
    setInstagramError('');
    const ok = await runCloudTask(
      () =>
        onSaveUpiSettings({
          ...upiSettings,
          instagramUrl: normalized,
        }),
      normalized ? 'Instagram link saved live to storefront.' : 'Instagram link cleared.',
    );
    if (ok) {
      setInstagramDraft(normalized);
    }
  };

  const openAddForm = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0] || 'Ceramics & Stone',
    });
    setFormError('');
    setShowInlineNewCat(false);
    setInlineNewCatInput('');
    setMode('form');
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      category: product.category,
      material: product.material,
      price: String(product.price),
      inStock: product.inStock,
      availability: product.availability,
      dimensions: product.dimensions,
      weight: product.weight,
      room: product.room,
      imageUrl: product.imageUrl ?? '',
      description: product.description,
      craftNotes: product.craftNotes,
      careInstructions: product.careInstructions,
      finishName: product.variants[0]?.name ?? 'Natural Finish',
      finishHex: product.variants[0]?.swatchHex ?? '#C9C0B1',
    });
    setFormError('');
    setShowInlineNewCat(false);
    setInlineNewCatInput('');
    setMode('form');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      setFormError('');
    } catch {
      setFormError('Could not load that image file. Please try a JPG or PNG image.');
    }
    e.target.value = '';
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(form.price);
    if (!form.name.trim() || !form.material.trim() || !form.description.trim()) {
      setFormError('Please enter a product name, material, and description.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Please enter a valid price greater than 0.');
      return;
    }

    if (editingProduct) {
      const updatedVariants = [...editingProduct.variants];
      if (updatedVariants.length > 0) {
        updatedVariants[0] = {
          ...updatedVariants[0],
          name: form.finishName.trim() || updatedVariants[0].name,
          swatchHex: form.finishHex || updatedVariants[0].swatchHex,
        };
      } else {
        updatedVariants.push({
          id: `${editingProduct.id}-v1`,
          name: form.finishName.trim() || 'Natural Finish',
          swatchHex: form.finishHex || '#C9C0B1',
          priceDelta: 0,
        });
      }

      const updated: Product = {
        ...editingProduct,
        name: form.name.trim(),
        category: form.category,
        material: form.material.trim(),
        price: Math.round(parsedPrice),
        inStock: form.inStock,
        availability: form.availability,
        dimensions: form.dimensions.trim() || 'Standard Studio Size',
        weight: form.weight.trim() || '1.5 kg',
        room: form.room.trim() || 'Living Room',
        imageUrl: form.imageUrl.trim() || undefined,
        description: form.description.trim(),
        craftNotes: form.craftNotes.trim() || 'Hand-finished in small studio batches.',
        careInstructions: form.careInstructions.trim() || 'Wipe gently with a dry soft cloth.',
        variants: updatedVariants,
      };
      const ok = await runCloudTask(
        () => onUpdateProduct(updated),
        `Updated "${updated.name}" live on storefront.`,
      );
      if (ok) {
        setMode('list');
        setEditingProduct(null);
      }
    } else {
      const slug = form.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const id = `nt-${(slug || 'piece').slice(0, 80)}-${Date.now().toString(36)}`;
      const created: Product = {
        id,
        slug: slug || id,
        name: form.name.trim(),
        category: form.category,
        material: form.material.trim(),
        price: Math.round(parsedPrice),
        inStock: form.inStock,
        availability: form.availability,
        dimensions: form.dimensions.trim() || 'Standard Studio Size',
        weight: form.weight.trim() || '1.5 kg',
        room: form.room.trim() || 'Living Room',
        imageUrl: form.imageUrl.trim() || undefined,
        description: form.description.trim(),
        craftNotes: form.craftNotes.trim() || 'Hand-finished in small studio batches.',
        careInstructions: form.careInstructions.trim() || 'Wipe gently with a dry soft cloth.',
        variants: [
          {
            id: `${id}-v1`,
            name: form.finishName.trim() || 'Natural Finish',
            swatchHex: form.finishHex || '#C9C0B1',
            priceDelta: 0,
          },
        ],
      };
      const ok = await runCloudTask(
        () => onAddProduct(created),
        `Published "${created.name}" live to storefront.`,
      );
      if (ok) {
        setMode('list');
        setEditingProduct(null);
      }
    }
  };

  const handleExportCatalog = () => {
    const blob = new Blob([JSON.stringify(products, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nitaara-catalog.json';
    a.click();
    URL.revokeObjectURL(url);
    flashStatus('Catalog exported as nitaara-catalog.json.');
  };

  const handleImportCatalog = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].id && parsed[0].name) {
          void runCloudTask(
            () => onImportCatalog(parsed as Product[]),
            `Published ${parsed.length} imported products live to storefront.`,
          );
        } else {
          setFormError('Invalid catalog JSON file.');
        }
      } catch {
        setFormError('Could not read catalog JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="nitaara Store Admin Panel"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-full md:h-auto md:max-h-[90vh] bg-[#FAF6EE] border border-[#E5DCCB] rounded-none md:rounded-lg flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#FFFDF8] border-b border-[#E5DCCB] flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-medium text-[#9E7835]">
              NITAARA Home Decor · Store Management{isAdminUser && authUser?.email ? ` · ${authUser.email}` : ''}
            </p>
            <h2 className="font-serif text-2xl font-normal text-[#231E18]">
              Store Admin Panel
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            {authUser && isAdminUser && (
              <>
                <button
                  type="button"
                  onClick={() => setShowUpiSetup((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] border border-[#DDD2BE] bg-[#FAF6EE] hover:border-[#241F19] text-xs font-medium text-[#231E18] rounded-sm cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>UPI &amp; WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={handleGoogleSignOut}
                  disabled={isAuthBusy}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] border border-[#DDD2BE] bg-[#FAF6EE] hover:border-[#241F19] text-xs font-medium text-[#231E18] rounded-sm cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Store Admin Panel"
              className="w-10 h-10 flex items-center justify-center text-[#5E5448] hover:text-[#231E18] hover:bg-[#EFE6D6] rounded-sm cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!authReady ? (
          <div className="p-8 md:p-14 flex flex-col items-center justify-center text-center">
            <p className="text-sm text-[#5E5448]">Checking store authentication...</p>
          </div>
        ) : !authUser ? (
          <div className="p-8 md:p-14 flex flex-col items-center justify-center text-center">
            <Lock className="w-7 h-7 text-[#9E7835] mb-3" />
            <h3 className="font-serif text-2xl text-[#231E18]">Store Owner Sign-In</h3>
            <p className="mt-2 text-sm text-[#5E5448] max-w-md leading-relaxed">
              Sign in with your Google account ({PRIMARY_OWNER_EMAIL}) so products, stock updates, and categories you add go live for all visitors immediately.
            </p>
            {authError && (
              <p role="alert" className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-sm max-w-sm">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isAuthBusy}
              className="mt-6 px-6 py-3 min-h-[44px] bg-[#241F19] hover:bg-[#15120E] text-white text-sm font-medium rounded-full transition-colors cursor-pointer disabled:opacity-60"
            >
              {isAuthBusy ? 'Signing in...' : 'Sign in with Google'}
            </button>
          </div>
        ) : !isAdminUser ? (
          <div className="p-8 md:p-14 flex flex-col items-center justify-center text-center">
            <Lock className="w-7 h-7 text-[#8A3B2E] mb-3" />
            <h3 className="font-serif text-2xl text-[#231E18]">Access Restricted</h3>
            <p className="mt-2 text-sm text-[#5E5448] max-w-md leading-relaxed">
              Signed in as <span className="font-medium text-[#231E18]">{authUser.email}</span>. Only the store owner ({PRIMARY_OWNER_EMAIL}) can publish changes to the live store.
            </p>
            <button
              type="button"
              onClick={handleGoogleSignOut}
              disabled={isAuthBusy}
              className="mt-6 px-5 py-2.5 min-h-[42px] border border-[#DDD2BE] bg-[#FFFDF8] hover:border-[#241F19] text-sm font-medium text-[#231E18] rounded-sm cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Initial Cloud Sync Callout if Firestore catalog is not published yet */}
            {!hasCloudCatalog && (
              <div className="p-4 bg-[#FFFDF8] border border-[#9E7835]/50 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-[#5E5448] space-y-0.5">
                  <span className="font-semibold text-[#231E18] block">
                    Publish Store Catalog to Cloud
                  </span>
                  <span>
                    Sync your current items and categories to Firebase once so every visitor sees them across all devices.
                  </span>
                </div>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() =>
                    void runCloudTask(
                      onPublishToCloud,
                      'Catalog & categories published live to Firebase.',
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[38px] bg-[#241F19] hover:bg-[#15120E] text-white text-xs font-medium rounded-sm cursor-pointer shrink-0 disabled:opacity-60"
                >
                  <CloudUpload className="w-4 h-4" />
                  <span>{isSaving ? 'Publishing...' : 'Publish to Cloud'}</span>
                </button>
              </div>
            )}

            {/* UPI Payment Configuration Strip */}
            {showUpiSetup && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!upiDraft.upiId.trim()) return;
                  void runCloudTask(
                    () =>
                      onSaveUpiSettings({
                        upiId: upiDraft.upiId.trim(),
                        payeeName: upiDraft.payeeName.trim() || 'nitaara Home Atelier',
                        currencySymbol: upiDraft.currencySymbol,
                        whatsappNumber: upiDraft.whatsappNumber.replace(/[^\d]/g, '') || '919876543210',
                        instagramUrl: upiSettings.instagramUrl ?? '',
                      }),
                    'UPI & WhatsApp settings saved live.',
                  ).then((ok) => {
                    if (ok) setShowUpiSetup(false);
                  });
                }}
                className="p-4 bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-[#231E18] block">
                      UPI Payment, Currency &amp; WhatsApp Confirmation
                    </span>
                    <span className="text-xs text-[#7C7062]">
                      Customers pay via your UPI ID and send their payment screenshot to your WhatsApp number to confirm orders.
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                  <div>
                    <label htmlFor="upi-id-input" className="block text-xs font-medium text-[#231E18] mb-1">
                      Merchant UPI ID *
                    </label>
                    <input
                      id="upi-id-input"
                      type="text"
                      required
                      value={upiDraft.upiId}
                      onChange={(e) => setUpiDraft((prev) => ({ ...prev, upiId: e.target.value }))}
                      placeholder="yourname@okaxis"
                      className="w-full px-3 py-2 min-h-[38px] bg-[#FAF6EE] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                    />
                  </div>
                  <div>
                    <label htmlFor="upi-name-input" className="block text-xs font-medium text-[#231E18] mb-1">
                      Payee Name
                    </label>
                    <input
                      id="upi-name-input"
                      type="text"
                      value={upiDraft.payeeName}
                      onChange={(e) => setUpiDraft((prev) => ({ ...prev, payeeName: e.target.value }))}
                      placeholder="nitaara Home Atelier"
                      className="w-full px-3 py-2 min-h-[38px] bg-[#FAF6EE] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                    />
                  </div>
                  <div>
                    <label htmlFor="whatsapp-number-input" className="block text-xs font-medium text-[#231E18] mb-1">
                      WhatsApp Number *
                    </label>
                    <input
                      id="whatsapp-number-input"
                      type="tel"
                      required
                      value={upiDraft.whatsappNumber}
                      onChange={(e) =>
                        setUpiDraft((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                      }
                      placeholder="919876543210"
                      className="w-full px-3 py-2 min-h-[38px] bg-[#FAF6EE] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] tabular-nums focus:outline-none focus:border-[#9E7835]"
                    />
                  </div>
                  <div>
                    <label htmlFor="store-currency-select" className="block text-xs font-medium text-[#231E18] mb-1">
                      Store Currency
                    </label>
                    <select
                      id="store-currency-select"
                      value={upiDraft.currencySymbol}
                      onChange={(e) =>
                        setUpiDraft((prev) => ({
                          ...prev,
                          currencySymbol: e.target.value as '₹' | '$',
                        }))
                      }
                      className="w-full px-3 py-2 min-h-[38px] bg-[#FAF6EE] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                    >
                      <option value="₹">₹ INR (Indian Rupee)</option>
                      <option value="$">$ USD (US Dollar)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-4 py-2 min-h-[38px] bg-[#241F19] hover:bg-[#15120E] text-white text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    {isSaving ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </form>
            )}

            {/* Status & Error Feedback */}
            {cloudError && (
              <p role="alert" className="px-4 py-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm">
                {cloudError}
              </p>
            )}

            {statusMessage && (
              <div className="px-4 py-2.5 bg-[#241F19] text-white text-xs font-medium rounded-sm flex items-center gap-2">
                <Check className="w-4 h-4 text-[#D8B467] shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            {mode === 'list' ? (
              <>
                {/* Summary & Toolbar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E5DCCB]">
                  <div className="flex items-center gap-3 text-sm text-[#5E5448] tabular-nums">
                    <span className="font-medium text-[#231E18]">{products.length} products</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#2E5D46] font-medium">{inStockCount} In Stock</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#8A3B2E]">{outOfStockCount} Out of Stock</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={openAddForm}
                      disabled={isSaving}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] bg-[#241F19] hover:bg-[#15120E] text-white text-xs font-medium rounded-sm transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Product</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportCatalog}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] border border-[#DDD2BE] bg-[#FFFDF8] hover:border-[#241F19] text-xs font-medium text-[#231E18] rounded-sm cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      disabled={isSaving}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] border border-[#DDD2BE] bg-[#FFFDF8] hover:border-[#241F19] text-xs font-medium text-[#231E18] rounded-sm cursor-pointer disabled:opacity-60"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Import</span>
                    </button>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept="application/json"
                      onChange={handleImportCatalog}
                      className="hidden"
                    />

                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        disabled={isSaving}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] border border-[#DDD2BE] bg-[#FFFDF8] hover:border-[#241F19] text-xs font-medium text-[#5E5448] rounded-sm cursor-pointer disabled:opacity-60"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => {
                            void runCloudTask(
                              onResetCatalog,
                              'Catalog restored to default pieces.',
                            ).then(() => setConfirmReset(false));
                          }}
                          className="px-3 py-2 min-h-[40px] bg-[#8A3B2E] text-white text-xs font-medium rounded-sm cursor-pointer disabled:opacity-60"
                        >
                          Confirm Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="px-2.5 py-2 min-h-[40px] text-xs text-[#52524D] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Category Management Section */}
                <section
                  aria-label="Manage Categories"
                  className="p-4 bg-[#FFFDF8] border border-[#E5DCCB] rounded-sm space-y-3.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#9E7835]" aria-hidden="true" />
                      <h3 className="text-xs font-semibold text-[#231E18] uppercase tracking-wide">
                        Categories ({categories.length})
                      </h3>
                    </div>
                    <p className="text-xs text-[#7C7062]">
                      Added categories sync live to storefront filters and product forms.
                    </p>
                  </div>

                  <form onSubmit={handleAddCategorySubmit} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={newCategoryInput}
                      onChange={(e) => {
                        setNewCategoryInput(e.target.value);
                        if (categoryError) setCategoryError('');
                      }}
                      placeholder="New category name (e.g. Wall Art, Mirrors, Brassware)"
                      aria-label="New category name"
                      className="flex-1 px-3 py-2 min-h-[38px] bg-[#FAF6EE] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] placeholder:text-[#8E8272] focus:outline-none focus:border-[#9E7835]"
                    />
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[38px] bg-[#241F19] hover:bg-[#15120E] text-white text-xs font-medium rounded-sm transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Category</span>
                    </button>
                  </form>

                  {categoryError && (
                    <p role="alert" className="text-xs text-red-700">
                      {categoryError}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const itemCount = products.filter((p) => p.category === cat).length;
                      const isConfirming = confirmDeleteCat === cat;
                      return (
                        <div
                          key={cat}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FAF6EE] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18]"
                        >
                          <span className="font-medium">{cat}</span>
                          <span className="text-[#7C7062] tabular-nums">({itemCount})</span>
                          {categories.length > 1 &&
                            (isConfirming ? (
                              <span className="inline-flex items-center gap-1 ml-1">
                                <button
                                  type="button"
                                  disabled={isSaving}
                                  onClick={() => {
                                    void runCloudTask(
                                      () => onDeleteCategory(cat),
                                      `Removed category "${cat}".`,
                                    ).then(() => setConfirmDeleteCat(null));
                                  }}
                                  className="px-2 py-0.5 bg-[#8A3B2E] text-white text-[11px] font-medium rounded-sm cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCat(null)}
                                  className="px-1.5 py-0.5 text-[11px] text-[#5E5448] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => {
                                  if (itemCount === 0) {
                                    void runCloudTask(
                                      () => onDeleteCategory(cat),
                                      `Removed category "${cat}".`,
                                    );
                                  } else {
                                    setConfirmDeleteCat(cat);
                                  }
                                }}
                                aria-label={`Remove category ${cat}`}
                                className="p-0.5 text-[#8E8272] hover:text-[#8A3B2E] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            ))}
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Connect on Social Media Section */}
                <section
                  aria-label="Connect on Social Media"
                  className="p-4 bg-[#FFFDF8] border border-[#E5DCCB] rounded-sm space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Instagram className="w-4 h-4 text-[#9E7835]" aria-hidden="true" />
                      <h3 className="text-xs font-semibold text-[#231E18] uppercase tracking-wide">
                        Connect on Social Media
                      </h3>
                    </div>
                    {upiSettings.instagramUrl && (
                      <a
                        href={upiSettings.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#9E7835] hover:text-[#231E18] underline underline-offset-2"
                      >
                        <span>Open Live Instagram Link</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <p className="text-xs text-[#7C7062]">
                    Add your Instagram profile URL or @handle below so customers can follow nitaara directly from your website.
                  </p>

                  <form onSubmit={handleSaveInstagramSubmit} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={instagramDraft}
                      onChange={(e) => {
                        setInstagramDraft(e.target.value);
                        if (instagramError) setInstagramError('');
                      }}
                      placeholder="https://instagram.com/nitaarahome or @nitaarahome"
                      aria-label="Instagram profile link"
                      className="flex-1 px-3 py-2 min-h-[38px] bg-[#FAF6EE] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] placeholder:text-[#8E8272] focus:outline-none focus:border-[#9E7835]"
                    />
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[38px] bg-[#241F19] hover:bg-[#15120E] text-white text-xs font-medium rounded-sm transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Instagram Link</span>
                    </button>
                  </form>

                  {instagramError && (
                    <p role="alert" className="text-xs text-red-700">
                      {instagramError}
                    </p>
                  )}
                </section>

                {/* Product Management Rows */}
                <div className="space-y-3">
                  {products.map((product) => (
                    <div
                      key={product.id}
                      className="p-4 bg-[#FFFDF8] border border-[#E5DCCB] rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-24 aspect-[4/3] bg-[#EFE6D6] rounded-sm overflow-hidden shrink-0">
                          <ProductVisual product={product} />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[#7C7062]">
                            <span>{product.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{product.material}</span>
                          </div>
                          <h3 className="mt-0.5 text-sm font-semibold text-[#231E18] truncate">
                            {product.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#5E5448] line-clamp-1 max-w-md">
                            {product.description}
                          </p>
                          <p className="mt-1 text-sm font-medium text-[#231E18] tabular-nums">
                            {upiSettings.currencySymbol}
                            {product.price}
                          </p>
                        </div>
                      </div>

                      {/* Controls: ON/OFF Stock Toggle, Edit, Delete */}
                      <div className="flex flex-wrap items-center gap-4 shrink-0 md:justify-end">
                        <div className="flex items-center gap-2.5 pr-2 border-r border-[#E5DCCB]">
                          <button
                            type="button"
                            role="switch"
                            disabled={isSaving}
                            aria-checked={product.inStock}
                            aria-label={`Toggle stock status for ${product.name}`}
                            onClick={() => {
                              void runCloudTask(
                                () => onToggleStock(product.id),
                                `${product.name} marked as ${
                                  product.inStock ? 'Out of Stock' : 'In Stock'
                                }.`,
                              );
                            }}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E7835] disabled:opacity-60 ${
                              product.inStock ? 'bg-[#2E5D46]' : 'bg-[#CFC5B4]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ${
                                product.inStock ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                          <span
                            className={`text-xs font-medium min-w-[84px] ${
                              product.inStock ? 'text-[#2E5D46]' : 'text-[#8A3B2E]'
                            }`}
                          >
                            {product.inStock ? 'In Stock (ON)' : 'Out of Stock'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openEditForm(product)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] border border-[#DDD2BE] hover:border-[#241F19] bg-[#FAF6EE] text-xs font-medium text-[#231E18] rounded-sm cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        {confirmDeleteId === product.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => {
                                void runCloudTask(
                                  () => onDeleteProduct(product.id),
                                  `Removed "${product.name}".`,
                                ).then(() => setConfirmDeleteId(null));
                              }}
                              className="px-3 py-2 min-h-[38px] bg-[#8A3B2E] text-white text-xs font-medium rounded-sm cursor-pointer disabled:opacity-60"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-2 min-h-[38px] text-xs text-[#5E5448] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="w-9 h-9 flex items-center justify-center text-[#8E8272] hover:text-[#8A3B2E] hover:bg-[#FAF6EE] rounded-sm cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              /* Add / Edit Product Form */
              <form onSubmit={handleFormSubmit} className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#E5DCCB]">
                  <h3 className="font-serif text-2xl text-[#231E18]">
                    {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Product'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('list');
                      setEditingProduct(null);
                    }}
                    className="text-xs font-medium text-[#5E5448] hover:text-[#231E18] underline underline-offset-4 cursor-pointer"
                  >
                    Back to Inventory List
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Image Upload & Preview */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="aspect-[4/3] w-full bg-[#EFE6D6] border border-[#DDD2BE] rounded-sm overflow-hidden flex items-center justify-center">
                      {form.imageUrl ? (
                        <img
                          src={form.imageUrl}
                          alt="Product preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center p-6 text-xs text-[#7C7062]">
                          <p className="font-medium text-[#231E18]">Product Image Preview</p>
                          <p className="mt-1">Upload a photo or paste an image link below.</p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] hover:border-[#241F19] text-xs font-medium text-[#231E18] rounded-sm cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Product Photo</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />

                      <div>
                        <label htmlFor="prod-img-url" className="block text-xs font-medium text-[#5E5448] mb-1">
                          Or Paste Image URL
                        </label>
                        <input
                          id="prod-img-url"
                          type="text"
                          value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                          onChange={(e) => setForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                          placeholder="https://... or /assets/..."
                          className="w-full px-3 py-2 min-h-[38px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                        />
                      </div>
                    </div>

                    {/* Stock ON/OFF Card */}
                    <div className="p-4 bg-[#FFFDF8] border border-[#E5DCCB] rounded-sm flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#231E18]">Inventory Status</p>
                        <p className="text-xs text-[#7C7062]">
                          {form.inStock
                            ? 'Available for customers to purchase'
                            : 'Shown as Out of Stock on storefront'}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={form.inStock}
                        onClick={() => setForm((prev) => ({ ...prev, inStock: !prev.inStock }))}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                          form.inStock ? 'bg-[#2E5D46]' : 'bg-[#CFC5B4]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ${
                            form.inStock ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Product Details Form Fields */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="prod-name" className="block text-xs font-medium text-[#231E18] mb-1">
                          Product Name *
                        </label>
                        <input
                          id="prod-name"
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                          placeholder="e.g. Terra Marble Pedestal"
                          className="w-full px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                        />
                      </div>

                      <div>
                        <label htmlFor="prod-price" className="block text-xs font-medium text-[#231E18] mb-1">
                          Price ({upiSettings.currencySymbol === '₹' ? 'INR ₹' : 'USD $'}) *
                        </label>
                        <input
                          id="prod-price"
                          type="number"
                          min="1"
                          required
                          value={form.price}
                          onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                          placeholder={upiSettings.currencySymbol === '₹' ? '2450' : '220'}
                          className="w-full px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] tabular-nums focus:outline-none focus:border-[#9E7835]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label htmlFor="prod-category" className="block text-xs font-medium text-[#231E18]">
                            Category
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setShowInlineNewCat((prev) => !prev);
                              setCategoryError('');
                            }}
                            className="text-xs font-medium text-[#9E7835] hover:text-[#231E18] hover:underline underline-offset-2 cursor-pointer"
                          >
                            {showInlineNewCat ? 'Close' : '+ New Category'}
                          </button>
                        </div>
                        <select
                          id="prod-category"
                          value={form.category}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              category: e.target.value as ProductCategory,
                            }))
                          }
                          className="w-full px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                        >
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        {showInlineNewCat && (
                          <div className="mt-2 space-y-1.5">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={inlineNewCatInput}
                                onChange={(e) => {
                                  setInlineNewCatInput(e.target.value);
                                  if (categoryError) setCategoryError('');
                                }}
                                placeholder="New category name"
                                aria-label="New category name"
                                className="flex-1 px-2.5 py-1.5 min-h-[34px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                              />
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => {
                                  const cleaned = validateCategoryName(inlineNewCatInput);
                                  if (!cleaned) return;
                                  void runCloudTask(
                                    () => onAddCategory(cleaned),
                                    `Added category "${cleaned}".`,
                                  ).then((ok) => {
                                    if (ok) {
                                      setForm((prev) => ({ ...prev, category: cleaned }));
                                      setInlineNewCatInput('');
                                      setShowInlineNewCat(false);
                                    }
                                  });
                                }}
                                className="px-3 py-1.5 min-h-[34px] bg-[#241F19] hover:bg-[#15120E] text-white text-xs font-medium rounded-sm cursor-pointer shrink-0 disabled:opacity-60"
                              >
                                Add
                              </button>
                            </div>
                            {categoryError && (
                              <p role="alert" className="text-xs text-red-700">
                                {categoryError}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      <div>
                        <label htmlFor="prod-material" className="block text-xs font-medium text-[#231E18] mb-1">
                          Material *
                        </label>
                        <input
                          id="prod-material"
                          type="text"
                          required
                          value={form.material}
                          onChange={(e) => setForm((prev) => ({ ...prev, material: e.target.value }))}
                          placeholder="e.g. Honed Limestone & Brass"
                          className="w-full px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="prod-desc" className="block text-xs font-medium text-[#231E18] mb-1">
                        Description *
                      </label>
                      <textarea
                        id="prod-desc"
                        rows={3}
                        required
                        value={form.description}
                        onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe the design, texture, and styling for this piece..."
                        className="w-full px-3 py-2 bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="prod-dim" className="block text-xs font-medium text-[#231E18] mb-1">
                          Dimensions
                        </label>
                        <input
                          id="prod-dim"
                          type="text"
                          value={form.dimensions}
                          onChange={(e) => setForm((prev) => ({ ...prev, dimensions: e.target.value }))}
                          placeholder="24 cm Ø × 30 cm H"
                          className="w-full px-3 py-2 min-h-[38px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                        />
                      </div>
                      <div>
                        <label htmlFor="prod-weight" className="block text-xs font-medium text-[#231E18] mb-1">
                          Weight
                        </label>
                        <input
                          id="prod-weight"
                          type="text"
                          value={form.weight}
                          onChange={(e) => setForm((prev) => ({ ...prev, weight: e.target.value }))}
                          placeholder="2.8 kg"
                          className="w-full px-3 py-2 min-h-[38px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                        />
                      </div>
                      <div>
                        <label htmlFor="prod-room" className="block text-xs font-medium text-[#231E18] mb-1">
                          Room / Placement
                        </label>
                        <input
                          id="prod-room"
                          type="text"
                          value={form.room}
                          onChange={(e) => setForm((prev) => ({ ...prev, room: e.target.value }))}
                          placeholder="Living Room"
                          className="w-full px-3 py-2 min-h-[38px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="prod-finish" className="block text-xs font-medium text-[#231E18] mb-1">
                          Primary Finish Name
                        </label>
                        <input
                          id="prod-finish"
                          type="text"
                          value={form.finishName}
                          onChange={(e) => setForm((prev) => ({ ...prev, finishName: e.target.value }))}
                          placeholder="Warm Ivory"
                          className="w-full px-3 py-2 min-h-[38px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                        />
                      </div>

                      <div>
                        <label htmlFor="prod-swatch" className="block text-xs font-medium text-[#231E18] mb-1">
                          Finish Swatch Color
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            id="prod-swatch"
                            type="color"
                            value={form.finishHex}
                            onChange={(e) => setForm((prev) => ({ ...prev, finishHex: e.target.value }))}
                            className="h-9 w-12 bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm cursor-pointer"
                          />
                          <span className="text-xs text-[#7C7062] tabular-nums">{form.finishHex}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="prod-craft" className="block text-xs font-medium text-[#231E18] mb-1">
                          Craft &amp; Provenance
                        </label>
                        <textarea
                          id="prod-craft"
                          rows={2}
                          value={form.craftNotes}
                          onChange={(e) => setForm((prev) => ({ ...prev, craftNotes: e.target.value }))}
                          placeholder="Optional provenance details..."
                          className="w-full px-3 py-2 bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                        />
                      </div>

                      <div>
                        <label htmlFor="prod-care" className="block text-xs font-medium text-[#231E18] mb-1">
                          Care Instructions
                        </label>
                        <textarea
                          id="prod-care"
                          rows={2}
                          value={form.careInstructions}
                          onChange={(e) => setForm((prev) => ({ ...prev, careInstructions: e.target.value }))}
                          placeholder="Optional cleaning / care guidance..."
                          className="w-full px-3 py-2 bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                        />
                      </div>
                    </div>

                    {formError && (
                      <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-sm">
                        {formError}
                      </p>
                    )}

                    <div className="pt-2 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setMode('list');
                          setEditingProduct(null);
                        }}
                        className="px-4 py-2.5 min-h-[42px] border border-[#DDD2BE] bg-[#FFFDF8] text-xs font-medium text-[#231E18] rounded-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="px-6 py-2.5 min-h-[42px] bg-[#241F19] hover:bg-[#15120E] text-white text-xs font-medium rounded-sm cursor-pointer disabled:opacity-60"
                      >
                        {isSaving
                          ? 'Publishing...'
                          : editingProduct
                          ? 'Save Changes Live'
                          : 'Publish Product Live'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
