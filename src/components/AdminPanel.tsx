import {
  Check,
  Download,
  Lock,
  Pencil,
  Plus,
  QrCode,
  RotateCcw,
  Tag,
  Trash2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Product, ProductCategory, UpiSettings } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

interface AdminPanelProps {
  isOpen: boolean;
  products: Product[];
  categories: ProductCategory[];
  upiSettings: UpiSettings;
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onToggleStock: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onAddCategory: (category: string) => void;
  onDeleteCategory: (category: string) => void;
  onImportCatalog: (products: Product[]) => void;
  onResetCatalog: () => void;
  onSaveUpiSettings: (settings: UpiSettings) => void;
}

const ADMIN_PIN_KEY = 'nitaara_admin_pin_v1';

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

function resizeImageToDataUrl(file: File, maxDim = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process image'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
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
  const [savedPin, setSavedPin] = useState<string>(() => {
    try {
      return localStorage.getItem(ADMIN_PIN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => !savedPin);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');
  const [showUpiSetup, setShowUpiSetup] = useState(false);
  const [upiDraft, setUpiDraft] = useState<UpiSettings>(upiSettings);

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
    setIsUnlocked(!savedPin);
    setPinInput('');
    setPinError('');
    setStatusMessage('');
    setUpiDraft(upiSettings);
  }, [isOpen, savedPin, upiSettings]);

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
    window.setTimeout(() => setStatusMessage(''), 2600);
  };

  const handlePinUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === savedPin) {
      setIsUnlocked(true);
      setPinError('');
    } else {
      setPinError('Incorrect passcode. Please try again.');
    }
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPinInput.trim();
    try {
      if (cleaned) {
        localStorage.setItem(ADMIN_PIN_KEY, cleaned);
        setSavedPin(cleaned);
        flashStatus('Admin passcode enabled.');
      } else {
        localStorage.removeItem(ADMIN_PIN_KEY);
        setSavedPin('');
        flashStatus('Admin passcode removed.');
      }
    } catch {
      // Ignore storage error
    }
    setNewPinInput('');
    setShowPinSetup(false);
  };

  const tryCreateCategory = (rawName: string): string | null => {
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
    onAddCategory(cleaned);
    flashStatus(`Added category "${cleaned}".`);
    return cleaned;
  };

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = tryCreateCategory(newCategoryInput);
    if (created) {
      setNewCategoryInput('');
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

  const handleFormSubmit = (e: React.FormEvent) => {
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
      onUpdateProduct(updated);
      flashStatus(`Updated "${updated.name}".`);
    } else {
      const slug = form.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const id = `nt-${slug || 'piece'}-${Date.now().toString(36)}`;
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
      onAddProduct(created);
      flashStatus(`Added "${created.name}" to storefront.`);
    }

    setMode('list');
    setEditingProduct(null);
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
          onImportCatalog(parsed as Product[]);
          flashStatus(`Imported ${parsed.length} products.`);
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
        className="w-full max-w-5xl h-full md:h-auto md:max-h-[90vh] bg-[#F7F7F5] border border-[#E4E4E0] rounded-none md:rounded-sm flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E4E4E0] flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-medium text-[#5C5C57]">nitaara.com · Store Management</p>
            <h2 className="font-serif text-2xl font-normal text-[#141413]">
              Store Admin Panel
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            {isUnlocked && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowUpiSetup((prev) => !prev);
                    setShowPinSetup(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] border border-[#DCDCD6] bg-[#F7F7F5] hover:border-[#141413] text-xs font-medium text-[#141413] rounded-sm cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>UPI &amp; WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPinSetup((prev) => !prev);
                    setShowUpiSetup(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] border border-[#DCDCD6] bg-[#F7F7F5] hover:border-[#141413] text-xs font-medium text-[#141413] rounded-sm cursor-pointer"
                >
                  {savedPin ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  <span>{savedPin ? 'Passcode Active' : 'Set Passcode'}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Store Admin Panel"
              className="w-10 h-10 flex items-center justify-center text-[#52524D] hover:text-[#141413] hover:bg-[#EAEAE6] rounded-sm cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Passcode Gate when locked */}
        {!isUnlocked ? (
          <div className="p-8 md:p-14 flex flex-col items-center justify-center text-center">
            <Lock className="w-7 h-7 text-[#1E3A2F] mb-3" />
            <h3 className="font-serif text-2xl text-[#141413]">Owner Passcode Required</h3>
            <p className="mt-1.5 text-sm text-[#52524D] max-w-sm">
              Enter your store passcode to add products, edit descriptions, or change stock status.
            </p>
            <form onSubmit={handlePinUnlock} className="mt-6 w-full max-w-xs space-y-3">
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter passcode"
                aria-label="Admin passcode"
                className="w-full px-3.5 py-2.5 min-h-[42px] bg-white border border-[#DCDCD6] rounded-sm text-sm text-center focus:outline-none focus:border-[#1E3A2F]"
              />
              {pinError && <p className="text-xs text-red-700">{pinError}</p>}
              <button
                type="submit"
                className="w-full py-2.5 min-h-[42px] bg-[#1E3A2F] hover:bg-[#162C23] text-white text-sm font-medium rounded-sm cursor-pointer"
              >
                Unlock Admin Panel
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* UPI Payment Configuration Strip */}
            {showUpiSetup && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!upiDraft.upiId.trim()) return;
                  onSaveUpiSettings({
                    upiId: upiDraft.upiId.trim(),
                    payeeName: upiDraft.payeeName.trim() || 'nitaara Home Atelier',
                    currencySymbol: upiDraft.currencySymbol,
                    whatsappNumber: upiDraft.whatsappNumber.replace(/[^\d]/g, '') || '919876543210',
                  });
                  setShowUpiSetup(false);
                  flashStatus('UPI & WhatsApp settings updated.');
                }}
                className="p-4 bg-white border border-[#DCDCD6] rounded-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-[#141413] block">
                      UPI Payment, Currency &amp; WhatsApp Confirmation
                    </span>
                    <span className="text-xs text-[#5C5C57]">
                      Customers pay via your UPI ID and send their payment screenshot to your WhatsApp number to confirm orders.
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                  <div>
                    <label htmlFor="upi-id-input" className="block text-xs font-medium text-[#141413] mb-1">
                      Merchant UPI ID *
                    </label>
                    <input
                      id="upi-id-input"
                      type="text"
                      required
                      value={upiDraft.upiId}
                      onChange={(e) => setUpiDraft((prev) => ({ ...prev, upiId: e.target.value }))}
                      placeholder="yourname@okaxis"
                      className="w-full px-3 py-2 min-h-[38px] bg-[#F7F7F5] border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="upi-name-input" className="block text-xs font-medium text-[#141413] mb-1">
                      Payee Name
                    </label>
                    <input
                      id="upi-name-input"
                      type="text"
                      value={upiDraft.payeeName}
                      onChange={(e) => setUpiDraft((prev) => ({ ...prev, payeeName: e.target.value }))}
                      placeholder="nitaara Home Atelier"
                      className="w-full px-3 py-2 min-h-[38px] bg-[#F7F7F5] border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="whatsapp-number-input" className="block text-xs font-medium text-[#141413] mb-1">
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
                      className="w-full px-3 py-2 min-h-[38px] bg-[#F7F7F5] border border-[#DCDCD6] rounded-sm text-xs tabular-nums focus:outline-none focus:border-[#1E3A2F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="store-currency-select" className="block text-xs font-medium text-[#141413] mb-1">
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
                      className="w-full px-3 py-2 min-h-[38px] bg-[#F7F7F5] border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                    >
                      <option value="₹">₹ INR (Indian Rupee)</option>
                      <option value="$">$ USD (US Dollar)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 min-h-[38px] bg-[#1E3A2F] hover:bg-[#162C23] text-white text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap"
                  >
                    Save Settings
                  </button>
                </div>
              </form>
            )}

            {/* Optional Passcode Setup Strip */}
            {showPinSetup && (
              <form
                onSubmit={handleSavePin}
                className="p-4 bg-white border border-[#DCDCD6] rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="text-xs text-[#52524D]">
                  <span className="font-semibold text-[#141413] block">
                    Protect Admin Panel with Passcode
                  </span>
                  Leave blank and save to remove passcode protection.
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value)}
                    placeholder={savedPin ? 'New passcode or blank' : 'Create passcode'}
                    aria-label="New admin passcode"
                    className="px-3 py-2 min-h-[38px] bg-[#F7F7F5] border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 min-h-[38px] bg-[#1E3A2F] text-white text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            {/* Status Feedback */}
            {statusMessage && (
              <div className="px-4 py-2.5 bg-[#1E3A2F] text-white text-xs font-medium rounded-sm flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            {mode === 'list' ? (
              <>
                {/* Summary & Toolbar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E4E4E0]">
                  <div className="flex items-center gap-3 text-sm text-[#52524D] tabular-nums">
                    <span className="font-medium text-[#141413]">{products.length} products</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#1E3A2F] font-medium">{inStockCount} In Stock</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#8A3B2E]">{outOfStockCount} Out of Stock</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={openAddForm}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] bg-[#1E3A2F] hover:bg-[#162C23] text-white text-xs font-medium rounded-sm transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Product</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportCatalog}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] border border-[#DCDCD6] bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-sm cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] border border-[#DCDCD6] bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-sm cursor-pointer"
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
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] border border-[#DCDCD6] bg-white hover:border-[#141413] text-xs font-medium text-[#52524D] rounded-sm cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onResetCatalog();
                            setConfirmReset(false);
                            flashStatus('Catalog restored to default pieces.');
                          }}
                          className="px-3 py-2 min-h-[40px] bg-[#8A3B2E] text-white text-xs font-medium rounded-sm cursor-pointer"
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
                  className="p-4 bg-white border border-[#E4E4E0] rounded-sm space-y-3.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#1E3A2F]" aria-hidden="true" />
                      <h3 className="text-xs font-semibold text-[#141413] uppercase tracking-wide">
                        Categories ({categories.length})
                      </h3>
                    </div>
                    <p className="text-xs text-[#5C5C57]">
                      Added categories appear immediately in storefront filters and product forms.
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
                      className="flex-1 px-3 py-2 min-h-[38px] bg-[#F7F7F5] border border-[#DCDCD6] rounded-sm text-xs text-[#141413] placeholder:text-[#787872] focus:outline-none focus:border-[#1E3A2F]"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[38px] bg-[#1E3A2F] hover:bg-[#162C23] text-white text-xs font-medium rounded-sm transition-colors cursor-pointer shrink-0"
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
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F7F7F5] border border-[#DCDCD6] rounded-sm text-xs text-[#141413]"
                        >
                          <span className="font-medium">{cat}</span>
                          <span className="text-[#5C5C57] tabular-nums">({itemCount})</span>
                          {categories.length > 1 &&
                            (isConfirming ? (
                              <span className="inline-flex items-center gap-1 ml-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteCategory(cat);
                                    setConfirmDeleteCat(null);
                                    flashStatus(`Removed category "${cat}".`);
                                  }}
                                  className="px-2 py-0.5 bg-[#8A3B2E] text-white text-[11px] font-medium rounded-sm cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCat(null)}
                                  className="px-1.5 py-0.5 text-[11px] text-[#52524D] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  if (itemCount === 0) {
                                    onDeleteCategory(cat);
                                    flashStatus(`Removed category "${cat}".`);
                                  } else {
                                    setConfirmDeleteCat(cat);
                                  }
                                }}
                                aria-label={`Remove category ${cat}`}
                                className="p-0.5 text-[#787872] hover:text-[#8A3B2E] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            ))}
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Product Management Rows */}
                <div className="space-y-3">
                  {products.map((product) => (
                    <div
                      key={product.id}
                      className="p-4 bg-white border border-[#E4E4E0] rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-24 aspect-[4/3] bg-[#EAEAE6] rounded-sm overflow-hidden shrink-0">
                          <ProductVisual product={product} />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[#5C5C57]">
                            <span>{product.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{product.material}</span>
                          </div>
                          <h3 className="mt-0.5 text-sm font-semibold text-[#141413] truncate">
                            {product.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#52524D] line-clamp-1 max-w-md">
                            {product.description}
                          </p>
                          <p className="mt-1 text-sm font-medium text-[#141413] tabular-nums">
                            {upiSettings.currencySymbol}
                            {product.price}
                          </p>
                        </div>
                      </div>

                      {/* Controls: ON/OFF Stock Toggle, Edit, Delete */}
                      <div className="flex flex-wrap items-center gap-4 shrink-0 md:justify-end">
                        {/* Explicit ON / OFF Stock Switch */}
                        <div className="flex items-center gap-2.5 pr-2 border-r border-[#EAEAE6]">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={product.inStock}
                            aria-label={`Toggle stock status for ${product.name}`}
                            onClick={() => {
                              onToggleStock(product.id);
                              flashStatus(
                                `${product.name} marked as ${
                                  product.inStock ? 'Out of Stock' : 'In Stock'
                                }.`,
                              );
                            }}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2F] ${
                              product.inStock ? 'bg-[#1E3A2F]' : 'bg-[#C8C7C0]'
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
                              product.inStock ? 'text-[#1E3A2F]' : 'text-[#8A3B2E]'
                            }`}
                          >
                            {product.inStock ? 'In Stock (ON)' : 'Out of Stock'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openEditForm(product)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] border border-[#DCDCD6] hover:border-[#141413] bg-[#F7F7F5] text-xs font-medium text-[#141413] rounded-sm cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        {confirmDeleteId === product.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteProduct(product.id);
                                setConfirmDeleteId(null);
                                flashStatus(`Removed "${product.name}".`);
                              }}
                              className="px-3 py-2 min-h-[38px] bg-[#8A3B2E] text-white text-xs font-medium rounded-sm cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-2 min-h-[38px] text-xs text-[#52524D] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="w-9 h-9 flex items-center justify-center text-[#787872] hover:text-[#8A3B2E] hover:bg-[#F7F7F5] rounded-sm cursor-pointer"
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
                <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E0]">
                  <h3 className="font-serif text-2xl text-[#141413]">
                    {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Product'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('list');
                      setEditingProduct(null);
                    }}
                    className="text-xs font-medium text-[#52524D] hover:text-[#141413] underline underline-offset-4 cursor-pointer"
                  >
                    Back to Inventory List
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Image Upload & Preview */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="aspect-[4/3] w-full bg-[#EAEAE6] border border-[#DCDCD6] rounded-sm overflow-hidden flex items-center justify-center">
                      {form.imageUrl ? (
                        <img
                          src={form.imageUrl}
                          alt="Product preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center p-6 text-xs text-[#5C5C57]">
                          <p className="font-medium text-[#141413]">Product Image Preview</p>
                          <p className="mt-1">Upload a photo or paste an image link below.</p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] bg-white border border-[#DCDCD6] hover:border-[#141413] text-xs font-medium text-[#141413] rounded-sm cursor-pointer"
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
                        <label htmlFor="prod-img-url" className="block text-xs font-medium text-[#5C5C57] mb-1">
                          Or Paste Image URL
                        </label>
                        <input
                          id="prod-img-url"
                          type="text"
                          value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                          onChange={(e) => setForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                          placeholder="https://... or /assets/..."
                          className="w-full px-3 py-2 min-h-[38px] bg-white border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                        />
                      </div>
                    </div>

                    {/* Stock ON/OFF Card */}
                    <div className="p-4 bg-white border border-[#E4E4E0] rounded-sm flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#141413]">Inventory Status</p>
                        <p className="text-xs text-[#5C5C57]">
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
                          form.inStock ? 'bg-[#1E3A2F]' : 'bg-[#C8C7C0]'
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
                        <label htmlFor="prod-name" className="block text-xs font-medium text-[#141413] mb-1">
                          Product Name *
                        </label>
                        <input
                          id="prod-name"
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                          placeholder="e.g. Terra Marble Pedestal"
                          className="w-full px-3 py-2 min-h-[40px] bg-white border border-[#DCDCD6] rounded-sm text-sm focus:outline-none focus:border-[#1E3A2F]"
                        />
                      </div>

                      <div>
                        <label htmlFor="prod-price" className="block text-xs font-medium text-[#141413] mb-1">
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
                          className="w-full px-3 py-2 min-h-[40px] bg-white border border-[#DCDCD6] rounded-sm text-sm tabular-nums focus:outline-none focus:border-[#1E3A2F]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label htmlFor="prod-category" className="block text-xs font-medium text-[#141413]">
                            Category
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setShowInlineNewCat((prev) => !prev);
                              setCategoryError('');
                            }}
                            className="text-xs font-medium text-[#1E3A2F] hover:underline underline-offset-2 cursor-pointer"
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
                          className="w-full px-3 py-2 min-h-[40px] bg-white border border-[#DCDCD6] rounded-sm text-sm focus:outline-none focus:border-[#1E3A2F]"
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
                                className="flex-1 px-2.5 py-1.5 min-h-[34px] bg-white border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const created = tryCreateCategory(inlineNewCatInput);
                                  if (created) {
                                    setForm((prev) => ({ ...prev, category: created }));
                                    setInlineNewCatInput('');
                                    setShowInlineNewCat(false);
                                  }
                                }}
                                className="px-3 py-1.5 min-h-[34px] bg-[#1E3A2F] text-white text-xs font-medium rounded-sm cursor-pointer shrink-0"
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
                        <label htmlFor="prod-material" className="block text-xs font-medium text-[#141413] mb-1">
                          Material *
                        </label>
                        <input
                          id="prod-material"
                          type="text"
                          required
                          value={form.material}
                          onChange={(e) => setForm((prev) => ({ ...prev, material: e.target.value }))}
                          placeholder="e.g. Honed Limestone & Brass"
                          className="w-full px-3 py-2 min-h-[40px] bg-white border border-[#DCDCD6] rounded-sm text-sm focus:outline-none focus:border-[#1E3A2F]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="prod-desc" className="block text-xs font-medium text-[#141413] mb-1">
                        Description *
                      </label>
                      <textarea
                        id="prod-desc"
                        rows={3}
                        required
                        value={form.description}
                        onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe the design, texture, and styling for this piece..."
                        className="w-full px-3 py-2 bg-white border border-[#DCDCD6] rounded-sm text-sm focus:outline-none focus:border-[#1E3A2F]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="prod-dim" className="block text-xs font-medium text-[#141413] mb-1">
                          Dimensions
                        </label>
                        <input
                          id="prod-dim"
                          type="text"
                          value={form.dimensions}
                          onChange={(e) => setForm((prev) => ({ ...prev, dimensions: e.target.value }))}
                          placeholder="24 cm Ø × 30 cm H"
                          className="w-full px-3 py-2 min-h-[38px] bg-white border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                        />
                      </div>
                      <div>
                        <label htmlFor="prod-weight" className="block text-xs font-medium text-[#141413] mb-1">
                          Weight
                        </label>
                        <input
                          id="prod-weight"
                          type="text"
                          value={form.weight}
                          onChange={(e) => setForm((prev) => ({ ...prev, weight: e.target.value }))}
                          placeholder="2.8 kg"
                          className="w-full px-3 py-2 min-h-[38px] bg-white border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                        />
                      </div>
                      <div>
                        <label htmlFor="prod-room" className="block text-xs font-medium text-[#141413] mb-1">
                          Room / Placement
                        </label>
                        <input
                          id="prod-room"
                          type="text"
                          value={form.room}
                          onChange={(e) => setForm((prev) => ({ ...prev, room: e.target.value }))}
                          placeholder="Living Room"
                          className="w-full px-3 py-2 min-h-[38px] bg-white border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="prod-finish" className="block text-xs font-medium text-[#141413] mb-1">
                          Primary Finish Name
                        </label>
                        <input
                          id="prod-finish"
                          type="text"
                          value={form.finishName}
                          onChange={(e) => setForm((prev) => ({ ...prev, finishName: e.target.value }))}
                          placeholder="Warm Ivory"
                          className="w-full px-3 py-2 min-h-[38px] bg-white border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                        />
                      </div>

                      <div>
                        <label htmlFor="prod-swatch" className="block text-xs font-medium text-[#141413] mb-1">
                          Finish Swatch Color
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            id="prod-swatch"
                            type="color"
                            value={form.finishHex}
                            onChange={(e) => setForm((prev) => ({ ...prev, finishHex: e.target.value }))}
                            className="h-9 w-12 bg-white border border-[#DCDCD6] rounded-sm cursor-pointer"
                          />
                          <span className="text-xs text-[#5C5C57] tabular-nums">{form.finishHex}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="prod-craft" className="block text-xs font-medium text-[#141413] mb-1">
                          Craft &amp; Provenance
                        </label>
                        <textarea
                          id="prod-craft"
                          rows={2}
                          value={form.craftNotes}
                          onChange={(e) => setForm((prev) => ({ ...prev, craftNotes: e.target.value }))}
                          placeholder="Optional provenance details..."
                          className="w-full px-3 py-2 bg-white border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
                        />
                      </div>

                      <div>
                        <label htmlFor="prod-care" className="block text-xs font-medium text-[#141413] mb-1">
                          Care Instructions
                        </label>
                        <textarea
                          id="prod-care"
                          rows={2}
                          value={form.careInstructions}
                          onChange={(e) => setForm((prev) => ({ ...prev, careInstructions: e.target.value }))}
                          placeholder="Optional cleaning / care guidance..."
                          className="w-full px-3 py-2 bg-white border border-[#DCDCD6] rounded-sm text-xs focus:outline-none focus:border-[#1E3A2F]"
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
                        className="px-4 py-2.5 min-h-[42px] border border-[#DCDCD6] bg-white text-xs font-medium text-[#141413] rounded-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 min-h-[42px] bg-[#1E3A2F] hover:bg-[#162C23] text-white text-xs font-medium rounded-sm cursor-pointer"
                      >
                        {editingProduct ? 'Save Changes' : 'Add Product to Store'}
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
