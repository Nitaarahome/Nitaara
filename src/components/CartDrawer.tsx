import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  type Product,
  type UpiSettings,
} from '../data/catalog';
import { ProductVisual } from './ProductVisual';

export interface BagItem {
  key: string;
  productId: string;
  variantId: string;
  variantName: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderReceipt {
  orderNumber: string;
  placedAt: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  postalCode: string;
  paymentMethod: 'upi' | 'card';
  upiRef?: string;
  currencySymbol?: '₹' | '$';
  items: BagItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  products: Product[];
  items: BagItem[];
  lastOrder: OrderReceipt | null;
  upiSettings: UpiSettings;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (receipt: OrderReceipt) => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export function CartDrawer({
  isOpen,
  products,
  items,
  lastOrder,
  upiSettings,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [upiRef, setUpiRef] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [formError, setFormError] = useState('');

  const cur = upiSettings.currencySymbol;

  useEffect(() => {
    if (!isOpen) return;
    if (items.length > 0 && step === 'confirmed') {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const qualifiesFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const shippingFee = qualifiesFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shippingFee;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const upiUri = `upi://pay?pa=${encodeURIComponent(upiSettings.upiId)}&pn=${encodeURIComponent(
    upiSettings.payeeName,
  )}&am=${total}&cu=INR&tn=${encodeURIComponent('NITAARA Order')}`;

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(upiSettings.upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const buildWhatsAppOrderUrl = (receipt: OrderReceipt) => {
    const cleanPhone = (upiSettings.whatsappNumber || '919876543210').replace(/[^\d]/g, '');
    const symbol = receipt.currencySymbol ?? cur;
    const itemLines = receipt.items
      .map((i) => `- ${i.quantity}x ${i.name} (${i.variantName}) - ${symbol}${i.unitPrice * i.quantity}`)
      .join('\n');
    const message = [
      `Hello nitaara, I have placed order #${receipt.orderNumber} and paid ${symbol}${receipt.total} via UPI.`,
      ``,
      `Items:`,
      itemLines,
      ``,
      `Name: ${receipt.customerName}`,
      `Phone: ${receipt.phone}`,
      `Address: ${receipt.address}, ${receipt.postalCode}`,
      receipt.upiRef ? `UPI Ref / UTR: ${receipt.upiRef}` : '',
      ``,
      `Attaching my UPI payment screenshot below to confirm my order.`,
    ]
      .filter((line) => line !== undefined)
      .join('\n');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !address.trim() || !postalCode.trim()) {
      setFormError('Please complete all delivery and contact fields before placing your order.');
      return;
    }
    if (!upiRef.trim()) {
      setFormError('Please complete your UPI payment and enter your UPI Transaction / UTR Ref ID (mandatory).');
      return;
    }
    setFormError('');
    setWhatsappOpened(false);
    const orderNum = `NT-${Math.floor(1000 + Math.random() * 9000)}`;
    const receipt: OrderReceipt = {
      orderNumber: orderNum,
      placedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      customerName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
      paymentMethod: 'upi',
      upiRef: upiRef.trim() || undefined,
      currencySymbol: cur,
      items: [...items],
      subtotal,
      shippingFee,
      total,
    };

    try {
      const formBody = new URLSearchParams({
        'form-name': 'nitaara-orders',
        orderNumber: receipt.orderNumber,
        customerName: receipt.customerName,
        email: receipt.email,
        phone: receipt.phone,
        address: receipt.address,
        postalCode: receipt.postalCode,
        upiRef: receipt.upiRef || 'Missing',
        items: receipt.items
          .map((i) => `${i.quantity}x ${i.name} (${i.variantName})`)
          .join(', '),
        total: `${cur}${receipt.total}`,
      });
      void fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString(),
      }).catch(() => {});
    } catch {
      // Ignore offline/non-Netlify form submission
    }

    onPlaceOrder(receipt);
    setUpiRef('');
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#231E18]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag and UPI checkout"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#FAF6EE] border-l border-[#E5DCCB] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 h-16 border-b border-[#E5DCCB] flex items-center justify-between bg-[#FAF6EE]">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="p-1.5 -ml-1.5 text-[#5E5448] hover:text-[#231E18] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-serif text-2xl font-normal text-[#231E18]">
              {step === 'bag' && 'Shopping Bag'}
              {step === 'checkout' && 'Delivery & UPI Payment'}
              {step === 'confirmed' && (whatsappOpened ? 'Order Verification Sent' : 'Send WhatsApp Screenshot')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-10 h-10 flex items-center justify-center text-[#5E5448] hover:text-[#231E18] rounded-sm cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Bag View */}
        {step === 'bag' && (
          <>
            {items.length > 0 && (
              <div className="px-6 py-3.5 bg-[#F4ECDC] border-b border-[#E5DCCB]">
                <p className="text-xs text-[#231E18] tabular-nums">
                  {qualifiesFreeShipping
                    ? 'Complimentary insured shipping unlocked for this order.'
                    : `Add ${cur}${remainingForFree} more for complimentary shipping (${cur}${FREE_SHIPPING_THRESHOLD}+).`}
                </p>
                <div className="mt-2 h-1 w-full bg-[#DDD2BE] overflow-hidden rounded-full">
                  <div
                    className="h-full bg-[#9E7835] transition-all duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {items.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-serif text-2xl text-[#231E18]">Your bag is empty.</p>
                  <p className="mt-2 text-sm text-[#5E5448]">
                    Explore carved travertine, alabaster lighting, and stoneware vessels to begin curating your space.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 min-h-[42px] bg-[#241F19] hover:bg-[#15120E] text-white text-sm font-medium rounded-full transition-colors cursor-pointer"
                  >
                    Browse Collection
                  </button>

                  {lastOrder && (
                    <div className="mt-10 pt-6 border-t border-[#E5DCCB] text-left">
                      <p className="text-xs font-medium text-[#9E7835]">Recent Order</p>
                      <p className="mt-1 text-sm font-medium text-[#231E18] tabular-nums">
                        Order #{lastOrder.orderNumber} — WhatsApp Screenshot Confirmation
                      </p>
                      <p className="mt-1 text-xs text-[#5E5448] tabular-nums">
                        {lastOrder.placedAt} · Total {lastOrder.currencySymbol ?? cur}
                        {lastOrder.total}
                      </p>
                      <button
                        type="button"
                        onClick={() => setStep('confirmed')}
                        className="mt-3 text-xs font-medium text-[#9E7835] hover:text-[#231E18] underline underline-offset-4 cursor-pointer"
                      >
                        Open Order &amp; Send Screenshot
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <ul className="divide-y divide-[#E5DCCB]">
                  {items.map((item) => {
                    const product = products.find((p) => p.id === item.productId);
                    return (
                      <li key={item.key} className="py-5 first:pt-0 flex gap-4">
                        <div className="w-24 aspect-[4/3] bg-[#EFE6D6] border border-[#E5DCCB] rounded-sm overflow-hidden shrink-0">
                          {product && (
                            <ProductVisual product={product} selectedVariantId={item.variantId} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold text-[#231E18] truncate">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.key)}
                                aria-label={`Remove ${item.name}`}
                                className="p-1 text-[#8E8272] hover:text-[#231E18] cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-xs text-[#7C7062] truncate">{item.variantName}</p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#DDD2BE] bg-[#FFFDF8] rounded-sm">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, -1)}
                                aria-label={`Decrease quantity for ${item.name}`}
                                className="w-8 h-8 flex items-center justify-center text-[#231E18] hover:bg-[#EFE6D6] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-medium tabular-nums text-[#231E18]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, 1)}
                                aria-label={`Increase quantity for ${item.name}`}
                                className="w-8 h-8 flex items-center justify-center text-[#231E18] hover:bg-[#EFE6D6] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="text-sm font-medium text-[#231E18] tabular-nums">
                              {cur}
                              {item.unitPrice * item.quantity}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#E5DCCB] bg-[#FFFDF8] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#5E5448]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {cur}
                      {subtotal}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5E5448]">
                    <span>Insured Delivery</span>
                    <span className="tabular-nums">
                      {shippingFee === 0 ? 'Complimentary' : `${cur}${shippingFee}`}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#E5DCCB] flex justify-between font-semibold text-[#231E18]">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">
                      {cur}
                      {total}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3 min-h-[44px] bg-[#241F19] hover:bg-[#15120E] text-white text-sm font-medium rounded-full transition-colors cursor-pointer"
                >
                  Proceed to UPI Checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Delivery + UPI Payment */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-y-auto">
            <div className="flex-1 px-6 py-6 space-y-5">
              <div className="p-4 bg-[#FFFDF8] border border-[#E5DCCB] rounded-sm text-xs space-y-1.5">
                <div className="flex justify-between text-[#5E5448]">
                  <span>
                    Items ({items.reduce((acc, i) => acc + i.quantity, 0)})
                  </span>
                  <span className="tabular-nums">
                    {cur}
                    {subtotal}
                  </span>
                </div>
                <div className="flex justify-between text-[#5E5448]">
                  <span>Shipping (Free over {cur}{FREE_SHIPPING_THRESHOLD})</span>
                  <span className="tabular-nums">
                    {shippingFee === 0 ? `${cur}0` : `${cur}${shippingFee}`}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-[#E5DCCB] flex justify-between font-semibold text-sm text-[#231E18]">
                  <span>Order Total</span>
                  <span className="tabular-nums">
                    {cur}
                    {total}
                  </span>
                </div>
              </div>

              <div className="space-y-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-[#9E7835] uppercase">
                  Recipient &amp; Delivery Address
                </h3>

                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-[#231E18] mb-1">
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="checkout-email" className="block text-xs font-medium text-[#231E18] mb-1">
                      Email
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#231E18] mb-1">
                      Phone Number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="checkout-address" className="block text-xs font-medium text-[#231E18] mb-1">
                    Street Address &amp; Apartment
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="14 Indiranagar 12th Main"
                    className="w-full px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="block text-xs font-medium text-[#231E18] mb-1">
                    City &amp; PIN / Postal Code
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Bengaluru, 560038"
                    className="w-full px-3 py-2 min-h-[40px] bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm text-sm text-[#231E18] focus:outline-none focus:border-[#9E7835]"
                  />
                </div>
              </div>

              {/* UPI Payment Box */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-semibold tracking-wide text-[#9E7835] uppercase">
                  Pay via UPI (GPay / PhonePe / Paytm / BHIM)
                </h3>

                <div className="p-4 bg-[#FFFDF8] border border-[#DDD2BE] rounded-sm space-y-4">
                  <div className="flex flex-col items-center text-center">
                    <div className="p-3 bg-white border border-[#E5DCCB] rounded-sm">
                      <QRCodeSVG
                        value={upiUri}
                        size={148}
                        bgColor="#FFFFFF"
                        fgColor="#231E18"
                        level="M"
                      />
                    </div>
                    <p className="mt-2.5 text-xs font-medium text-[#231E18] tabular-nums">
                      Scan QR to pay {cur}
                      {total} ({upiSettings.payeeName})
                    </p>
                  </div>

                  {/* Merchant UPI ID + Copy */}
                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#FAF6EE] border border-[#E5DCCB] rounded-sm text-xs">
                    <span className="font-medium text-[#231E18] truncate">
                      UPI ID: {upiSettings.upiId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FFFDF8] border border-[#DDD2BE] hover:border-[#241F19] text-[#231E18] rounded-sm cursor-pointer shrink-0"
                    >
                      {copiedUpi ? (
                        <>
                          <Check className="w-3 h-3 text-[#2E5D46]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Mobile Deep Link */}
                  <a
                    href={upiUri}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] border border-[#241F19] text-[#231E18] hover:bg-[#241F19] hover:text-white text-xs font-medium rounded-full transition-colors"
                  >
                    <span>Open UPI App to Pay {cur}{total}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>

                  {/* Mandatory UTR / Transaction ID input */}
                  <div>
                    <label htmlFor="upi-utr-input" className="block text-xs font-medium text-[#231E18] mb-1">
                      UPI Transaction / UTR Ref ID *
                    </label>
                    <input
                      id="upi-utr-input"
                      type="text"
                      required
                      value={upiRef}
                      onChange={(e) => setUpiRef(e.target.value)}
                      placeholder="Enter 12-digit UTR / UPI Transaction ID"
                      className="w-full px-3 py-2 min-h-[40px] bg-[#FAF6EE] border border-[#DDD2BE] rounded-sm text-xs text-[#231E18] tabular-nums focus:outline-none focus:border-[#9E7835]"
                    />
                  </div>

                  <p className="text-xs text-[#231E18] bg-[#F4ECDC] border border-[#DDD2BE] p-3 rounded-sm leading-relaxed">
                    Mandatory step: after paying via UPI, enter your UTR ID above and send your payment screenshot on WhatsApp in the next step to confirm your order.
                  </p>
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-sm">
                  {formError}
                </p>
              )}
            </div>

            <div className="p-6 border-t border-[#E5DCCB] bg-[#FFFDF8]">
              <button
                type="submit"
                className="w-full py-3 min-h-[44px] bg-[#241F19] hover:bg-[#15120E] text-white text-sm font-medium rounded-full transition-colors cursor-pointer tabular-nums"
              >
                Place Order &amp; Send Screenshot — {cur}
                {total}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Mandatory WhatsApp Screenshot Confirmation */}
        {step === 'confirmed' && lastOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#2E5D46] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-[#2E5D46]">
                    {whatsappOpened
                      ? `Order #${lastOrder.orderNumber} — WhatsApp Opened`
                      : `Order #${lastOrder.orderNumber} Pending — Screenshot Required`}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl text-[#231E18]">
                    Thank you, {lastOrder.customerName}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5E5448]">
                    {whatsappOpened
                      ? 'Send the attached UPI payment screenshot in your WhatsApp chat so our studio can verify and confirm your order.'
                      : 'Your order is not confirmed until you send your UPI payment screenshot on WhatsApp. Tap below to open WhatsApp with your pre-filled order details.'}
                  </p>
                </div>
              </div>

              <a
                href={buildWhatsAppOrderUrl(lastOrder)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWhatsappOpened(true)}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 min-h-[46px] bg-[#241F19] hover:bg-[#15120E] text-white text-sm font-medium rounded-full transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0 text-[#D8B467]" aria-hidden="true" />
                <span>Send Payment Screenshot on WhatsApp (Required)</span>
              </a>

              <div className="border border-[#E5DCCB] bg-[#FFFDF8] rounded-sm p-5 space-y-4 text-xs">
                <div className="flex justify-between text-[#7C7062]">
                  <span>Delivery Address</span>
                  <span className="text-right text-[#231E18] font-medium max-w-[200px]">
                    {lastOrder.address}, {lastOrder.postalCode}
                  </span>
                </div>
                <div className="flex justify-between text-[#7C7062]">
                  <span>Payment Verification</span>
                  <span className="text-[#231E18] font-medium tabular-nums">
                    UPI {lastOrder.upiRef ? `(Ref ${lastOrder.upiRef})` : '· WhatsApp Screenshot'}
                  </span>
                </div>

                <div className="pt-3 border-t border-[#E5DCCB] space-y-2">
                  {lastOrder.items.map((item) => (
                    <div key={item.key} className="flex justify-between gap-2 text-[#231E18]">
                      <span className="truncate">
                        {item.quantity} × {item.name} ({item.variantName})
                      </span>
                      <span className="tabular-nums shrink-0">
                        {lastOrder.currencySymbol ?? cur}
                        {item.unitPrice * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#E5DCCB] flex justify-between font-semibold text-sm text-[#231E18]">
                  <span>Total Paid</span>
                  <span className="tabular-nums">
                    {lastOrder.currencySymbol ?? cur}
                    {lastOrder.total}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-2">
              {!whatsappOpened && (
                <p className="text-center text-xs text-[#7C7062]">
                  Tap &ldquo;Send Payment Screenshot on WhatsApp&rdquo; above first to complete your order.
                </p>
              )}
              <button
                type="button"
                disabled={!whatsappOpened}
                onClick={() => {
                  setStep('bag');
                  onClose();
                }}
                className={`w-full py-3 min-h-[44px] text-sm font-medium rounded-full transition-colors ${
                  whatsappOpened
                    ? 'bg-[#241F19] hover:bg-[#15120E] text-white cursor-pointer'
                    : 'bg-[#E5DCCB] text-[#7C7062] cursor-not-allowed'
                }`}
              >
                {whatsappOpened ? 'Done — Continue Shopping' : 'Send WhatsApp Screenshot First'}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
