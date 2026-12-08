import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  X,
  MapPin,
  Navigation,
  Truck,
  ShieldCheck,
  CreditCard,
  Building,
  Zap,
  Check,
  CheckCircle2,
  ShoppingBag,
  Package,
  Plus,
  Minus,
  Ticket,
  Info,
  ExternalLink,
  Store,
  Smile,
  Edit3,
  Copy,
  Home,
  Wrench,
  Clock,
  Sparkles,
  Printer
} from 'lucide-react';

// Crisp platform-authentic mini payment badges
function CodBadge() {
  return (
    <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-emerald-600 text-white font-black text-[10px] tracking-tighter leading-none shadow-sm shrink-0">
      COD
    </span>
  );
}

function GCashBadge() {
  return (
    <span className="inline-flex items-center justify-center w-7 h-5 rounded bg-[#007DFE] text-white font-black text-[11px] leading-none shadow-sm shrink-0">
      G
    </span>
  );
}

function MayaBadge() {
  return (
    <span className="inline-flex items-center justify-center px-1.5 h-5 rounded bg-white text-[#00B14F] font-extrabold text-[9px] tracking-tight border border-emerald-500/30 leading-none shadow-sm shrink-0">
      maya
    </span>
  );
}

function BankBadge() {
  return (
    <span className="inline-flex items-center justify-center w-7 h-5 rounded bg-white/10 border border-white/15 text-neutral-200 shrink-0">
      <Building size={12} />
    </span>
  );
}

function CardMiniIcons({ activeBrand = '' }) {
  return (
    <div className="flex items-center space-x-1 mt-1.5">
      <span
        className={`px-1.5 py-0.5 rounded bg-white text-[#1A1F71] font-black italic text-[8px] leading-none border transition ${
          activeBrand === 'VISA' ? 'ring-2 ring-[#FE2C55] border-[#FE2C55]' : 'border-neutral-300 opacity-90'
        }`}
      >
        VISA
      </span>
      <span
        className={`inline-flex items-center px-1 py-0.5 rounded bg-white border leading-none transition ${
          activeBrand === 'MC' ? 'ring-2 ring-[#FE2C55] border-[#FE2C55]' : 'border-neutral-300 opacity-90'
        }`}
      >
        <span className="w-2.5 h-2.5 rounded-full bg-[#EB001B] inline-block"></span>
        <span className="w-2.5 h-2.5 rounded-full bg-[#F79E1B] -ml-1 inline-block opacity-90"></span>
      </span>
      <span
        className={`px-1.5 py-0.5 rounded bg-[#0E4C96] text-white font-bold text-[8px] leading-none transition ${
          activeBrand === 'JCB' ? 'ring-2 ring-[#FE2C55]' : 'opacity-90'
        }`}
      >
        JCB
      </span>
      <span className="px-1.5 py-0.5 rounded bg-[#006FCF] text-white font-bold text-[8px] leading-none opacity-90">
        AMEX
      </span>
    </div>
  );
}

function RadioDot({ selected }) {
  return (
    <span
      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
        selected
          ? 'bg-[#FE2C55] border-2 border-[#FE2C55] shadow-[0_0_10px_rgba(254,44,85,0.45)]'
          : 'border-2 border-neutral-600 bg-transparent'
      }`}
    >
      {selected && <span className="w-2 h-2 rounded-full bg-white"></span>}
    </span>
  );
}

export default function CheckoutPage() {
  const {
    cartItems,
    checkoutItem,
    setCheckoutItem,
    clearCheckoutItem,
    clearCart,
    updateQuantity
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isDirectBuy = !!checkoutItem;
  const itemsToCheckout = isDirectBuy ? [checkoutItem] : cartItems;

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedSnapshot, setPlacedSnapshot] = useState(null);

  // Location & Address State
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationSuccess, setLocationSuccess] = useState('');
  const [addressLabel, setAddressLabel] = useState('Home'); // 'Home' | 'Workshop'

  // Shipping & Contact State
  const [shippingDetails, setShippingDetails] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: 'Metro Manila',
    province: 'NCR',
    postalCode: '',
    paymentMethod: 'cod', // 'cod' | 'gcash' | 'maya' | 'bank' | 'card'
    notes: ''
  });

  // Delivery courier tier
  const [shippingTier, setShippingTier] = useState('standard'); // 'standard' | 'express'

  // UI & Voucher State
  const [shippingBreakdownOpen, setShippingBreakdownOpen] = useState(true);
  const [protectionEnabled, setProtectionEnabled] = useState(true);
  const [selectedVoucher, setSelectedVoucher] = useState('AUTO_PROMO'); // 'AUTO_PROMO' | 'FREE_SHIP' | 'NONE'
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState('');
  const [showPaymentSheet, setShowPaymentSheet] = useState(false);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [copiedText, setCopiedText] = useState('');

  // Payment-specific inputs & Gateway Modal
  const [showGCashModal, setShowGCashModal] = useState(false);
  const [gcashRedirecting, setGcashRedirecting] = useState(false);
  const [gcashPhone, setGcashPhone] = useState(user?.phone || '');
  const [gcashReferenceInput, setGcashReferenceInput] = useState('');
  const [mayaPhone, setMayaPhone] = useState(user?.phone || '');

  const [bankDetails, setBankDetails] = useState({
    bankName: 'BDO Unibank (Acct: 0041-8802-9912)',
    accountHolderName: '',
    accountNumber: '',
    transactionRef: ''
  });

  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardHolder: user?.name || '',
    expiry: '',
    cvv: ''
  });

  const [errors, setErrors] = useState({});

  // Live Voucher Countdown Timer
  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 21 * 60 + 37);
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (totalSecs) => {
    const h = String(Math.floor(totalSecs / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, '0');
    const s = String(totalSecs % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  // Calculations
  const totalUnits = itemsToCheckout.reduce((acc, item) => acc + item.quantity, 0);
  const merchandiseSubtotal = itemsToCheckout.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const baseShippingFee = shippingTier === 'express' ? 145 : 96;
  const qualifiesFreeShipping =
    shippingTier === 'standard' &&
    (merchandiseSubtotal >= 1500 || selectedVoucher === 'FREE_SHIP' || selectedVoucher === 'AUTO_PROMO');
  const shippingDiscount = qualifiesFreeShipping ? baseShippingFee : 0;
  const shippingSubtotal = baseShippingFee - shippingDiscount;

  const voucherDiscount =
    selectedVoucher === 'AUTO_PROMO' && merchandiseSubtotal >= 1000
      ? Math.min(250, Math.round(merchandiseSubtotal * 0.1))
      : selectedVoucher === 'CODE_R1VIP'
      ? Math.min(350, Math.round(merchandiseSubtotal * 0.12))
      : 0;

  const protectionFee = protectionEnabled ? Math.max(18, Math.round(merchandiseSubtotal * 0.015)) : 0;
  const totalSavings = shippingDiscount + voucherDiscount;
  const grandTotal = Math.max(0, merchandiseSubtotal + shippingSubtotal + protectionFee - voucherDiscount);

  // Detect active card brand while typing
  const detectCardBrand = (num) => {
    const digits = num.replace(/\D/g, '');
    if (digits.startsWith('4')) return 'VISA';
    if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'MC';
    if (digits.startsWith('35')) return 'JCB';
    return '';
  };

  const handleCardNumberChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    setCardDetails((prev) => ({ ...prev, cardNumber: formatted }));
  };

  const handleExpiryChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setCardDetails((prev) => ({ ...prev, expiry: formatted }));
  };

  const handleCopy = (label, value) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedText(label);
    setTimeout(() => setCopiedText(''), 2000);
  };

  const handleApplyPromoCode = () => {
    const code = promoCodeInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'R1VIP' || code === 'R1MOTO') {
      setSelectedVoucher('CODE_R1VIP');
      setPromoFeedback('Applied 12% OFF R1VIP voucher!');
    } else if (code === 'FREESHIP') {
      setSelectedVoucher('FREE_SHIP');
      setPromoFeedback('Free Standard Shipping unlocked!');
    } else {
      setPromoFeedback('Try codes: R1VIP, R1MOTO, or FREESHIP');
    }
    setTimeout(() => setPromoFeedback(''), 3500);
  };

  // Quantity adjustments for both Direct Buy & Full Cart
  const handleQtyChange = (item, delta) => {
    if (isDirectBuy) {
      setCheckoutItem((prev) =>
        prev ? { ...prev, quantity: Math.max(1, prev.quantity + delta) } : null
      );
    } else {
      updateQuantity(item.id, delta);
    }
  };

  const handleSwitchToFullCart = () => {
    clearCheckoutItem();
  };

  // Mask phone number Shopee/TikTok style
  const formatMaskedPhone = (rawPhone) => {
    if (!rawPhone) return 'Add phone number';
    const clean = rawPhone.replace(/\s+/g, '');
    if (clean.length <= 5) return clean;
    return `${clean.slice(0, 4)}*****${clean.slice(-2)}`;
  };

  // GPS Auto-detect
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setDetectingLocation(true);
    setLocationSuccess('');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          if (data && data.address) {
            const road = data.address.road || data.address.suburb || data.address.neighbourhood || '';
            const city = data.address.city || data.address.municipality || data.address.town || 'Metro Manila';
            const state = data.address.state || data.address.region || 'NCR';
            const postcode = data.address.postcode || '';

            setShippingDetails((prev) => ({
              ...prev,
              address: road ? `${road}, ${data.display_name.split(',')[0]}` : prev.address || data.display_name,
              city,
              province: state,
              postalCode: postcode || prev.postalCode
            }));
            setLocationSuccess('GPS location pinned successfully!');
          } else {
            setShippingDetails((prev) => ({
              ...prev,
              address: prev.address || `GPS Pin: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
            }));
            setLocationSuccess('GPS coordinates captured.');
          }
        } catch {
          setShippingDetails((prev) => ({
            ...prev,
            address: prev.address || `Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`
          }));
          setLocationSuccess('GPS Pin detected.');
        } finally {
          setDetectingLocation(false);
          setTimeout(() => setLocationSuccess(''), 4000);
        }
      },
      () => {
        setDetectingLocation(false);
        alert('Could not retrieve your location. Please type your delivery address manually.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleGCashRedirect = () => {
    if (!gcashPhone.trim()) {
      alert('Please enter your GCash mobile number to proceed.');
      return;
    }
    setGcashRedirecting(true);
    setTimeout(() => {
      setGcashRedirecting(false);
      setShowGCashModal(false);
      const generatedRef = 'GCASH-' + Math.floor(10000000 + Math.random() * 90000000);
      setGcashReferenceInput(generatedRef);
    }, 1800);
  };

  const validate = () => {
    const errs = {};
    if (!shippingDetails.fullName.trim()) errs.fullName = 'Full Name is required';
    if (!shippingDetails.phone.trim()) errs.phone = 'Mobile Phone is required';
    if (!shippingDetails.address.trim()) errs.address = 'Delivery Address is required';
    if (!shippingDetails.city.trim()) errs.city = 'City is required';
    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      setIsEditingAddress(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }

    if (shippingDetails.paymentMethod === 'bank' && !bankDetails.accountHolderName.trim()) {
      alert('Please enter your Bank Account Holder Name in the Bank Transfer section.');
      return false;
    }

    if (shippingDetails.paymentMethod === 'card' && cardDetails.cardNumber.replace(/\s/g, '').length < 12) {
      alert('Please enter a valid Credit/Debit Card number.');
      return false;
    }

    return true;
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (itemsToCheckout.length === 0) {
      alert('Your checkout list is empty.');
      return;
    }

    const ref = 'R1-' + Math.floor(100000 + Math.random() * 900000);
    const snapshot = {
      reference: ref,
      date: new Date().toISOString(),
      items: [...itemsToCheckout],
      total: grandTotal,
      savings: totalSavings,
      shippingTier,
      paymentMethod: shippingDetails.paymentMethod,
      shipping: { ...shippingDetails },
      addressLabel,
      bankDetails: shippingDetails.paymentMethod === 'bank' ? { ...bankDetails } : null,
      cardLast4: shippingDetails.paymentMethod === 'card' ? cardDetails.cardNumber.slice(-4) : null,
      gcashReference: shippingDetails.paymentMethod === 'gcash' ? gcashReferenceInput || 'GCASH-LINKED' : null
    };

    setPlacedSnapshot(snapshot);
    setOrderPlaced(true);

    try {
      const existingOrders = JSON.parse(localStorage.getItem('r1_customer_orders') || '[]');
      existingOrders.unshift(snapshot);
      localStorage.setItem('r1_customer_orders', JSON.stringify(existingOrders));
    } catch (err) {
      console.error(err);
    }

    if (isDirectBuy) {
      clearCheckoutItem();
    } else {
      clearCart();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPaymentLabel = (method) => {
    switch (method) {
      case 'cod':
        return 'Cash on delivery';
      case 'gcash':
        return 'GCash E-Wallet';
      case 'maya':
        return 'Maya Wallet';
      case 'bank':
        return 'Bank account transfer';
      case 'card':
        return 'Credit / Debit Card';
      default:
        return 'Cash on delivery';
    }
  };

  // =========================================================================
  // 1. ORDER CONFIRMED RECEIPT SCREEN (Shopee / TikTok Shop Tracking View)
  // =========================================================================
  if (orderPlaced && placedSnapshot) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
        <div className="rounded-3xl bg-gradient-to-b from-[#FE2C55]/20 via-[#121218] to-[#121218] border border-[#FE2C55]/30 p-6 sm:p-8 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 size={36} />
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
              Order Placed · To Ship
            </span>
            <h1 className="font-heading font-black text-2xl sm:text-3xl text-white">
              Thank You For Ordering!
            </h1>
            <p className="text-xs text-neutral-400 max-w-md mx-auto">
              Our Mandaluyong fulfillment hub is packing your performance parts for courier handoff.
            </p>
          </div>

          <div className="inline-flex items-center space-x-3 px-4 py-2 rounded-xl bg-black/40 border border-white/10">
            <span className="text-[11px] text-neutral-400">Order ID:</span>
            <span className="text-sm font-mono font-black text-[#FE2C55] tracking-wider">
              {placedSnapshot.reference}
            </span>
            <button
              type="button"
              onClick={() => handleCopy('orderId', placedSnapshot.reference)}
              className="text-neutral-400 hover:text-white transition"
              title="Copy Order ID"
            >
              {copiedText === 'orderId' ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            </button>
          </div>

          {/* Live Shopee/TikTok Tracking Stepper */}
          <div className="pt-4 grid grid-cols-4 gap-2 text-[10px]">
            {[
              { label: 'Order Placed', active: true },
              { label: 'To Pack', active: true },
              { label: 'Courier Pickup', active: false },
              { label: 'Delivered', active: false }
            ].map((step, i) => (
              <div key={step.label} className="flex flex-col items-center space-y-1.5">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-bold border ${
                    step.active
                      ? 'bg-[#FE2C55] border-[#FE2C55] text-white'
                      : 'bg-white/5 border-white/15 text-neutral-500'
                  }`}
                >
                  {step.active ? <Check size={12} /> : i + 1}
                </div>
                <span className={step.active ? 'text-white font-semibold' : 'text-neutral-500'}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Receipt Details */}
        <div className="rounded-2xl bg-[#121218] border border-white/10 p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
            <span className="font-heading font-bold text-sm text-white">Order Details</span>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center space-x-1 text-[11px] text-neutral-400 hover:text-white transition"
            >
              <Printer size={13} />
              <span>Print Receipt</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {placedSnapshot.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center space-x-3 min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-11 h-11 rounded-lg bg-black/50 border border-white/10 object-contain p-1 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-white font-semibold truncate">{item.name}</div>
                    <div className="text-[11px] text-neutral-400">Qty: {item.quantity}</div>
                  </div>
                </div>
                <span className="font-mono text-white font-semibold shrink-0">
                  ₱{(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-white/[0.07] space-y-2">
            <div className="flex justify-between">
              <span className="text-neutral-400">Recipient ({placedSnapshot.addressLabel})</span>
              <span className="text-white font-medium">{placedSnapshot.shipping.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Delivery Address</span>
              <span className="text-white font-medium text-right max-w-[240px]">
                {placedSnapshot.shipping.address}, {placedSnapshot.shipping.city}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Payment Method</span>
              <span className="text-white font-semibold">{getPaymentLabel(placedSnapshot.paymentMethod)}</span>
            </div>
            {placedSnapshot.savings > 0 && (
              <div className="flex justify-between">
                <span className="text-neutral-400">Total Discounts</span>
                <span className="text-[#FE2C55] font-mono font-bold">-₱{placedSnapshot.savings.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-white/[0.07] text-sm">
              <span className="text-white font-bold">Total Paid / Payable</span>
              <span className="text-[#FE2C55] font-mono font-black">₱{placedSnapshot.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/catalog"
            className="px-7 py-3 rounded-full bg-[#FE2C55] hover:bg-[#ff3b61] text-white font-bold text-xs tracking-wide transition shadow-lg shadow-rose-950 flex items-center space-x-2"
          >
            <ShoppingBag size={15} />
            <span>Continue Shopping</span>
          </Link>
          <Link
            to="/home"
            className="px-7 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white font-bold text-xs tracking-wide transition"
          >
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. EMPTY CHECKOUT STATE
  // =========================================================================
  if (itemsToCheckout.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
        <div className="w-20 h-20 rounded-2xl bg-[#121218] border border-white/10 text-neutral-500 flex items-center justify-center mx-auto">
          <ShoppingBag size={36} />
        </div>
        <div className="space-y-1.5">
          <h2 className="font-heading font-bold text-xl text-white">Your checkout is empty</h2>
          <p className="text-xs text-neutral-400">
            Tap Buy Now on any motorcycle part in the catalog or proceed from your shopping cart.
          </p>
        </div>
        <Link
          to="/catalog"
          className="inline-flex items-center space-x-2 px-7 py-3 rounded-full bg-[#FE2C55] hover:bg-[#ff3b61] text-white font-bold text-xs transition"
        >
          <Package size={15} />
          <span>Explore Products</span>
        </Link>
      </div>
    );
  }

  const addressMissing = !shippingDetails.fullName || !shippingDetails.phone || !shippingDetails.address;
  const showAddressEditor = isEditingAddress || addressMissing;
  const activeCardBrand = detectCardBrand(cardDetails.cardNumber);

  return (
    <div className="min-h-screen bg-[#070709] text-neutral-100 pb-40 lg:pb-14">
      {/* =====================================================================
          TOP HEADER BAR (TikTok Shop / Shopee "Order summary")
          ===================================================================== */}
      <div className="sticky top-16 z-30 bg-[#0b0b10]/95 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="p-1.5 -ml-1.5 rounded-full hover:bg-white/10 text-neutral-200 transition"
              aria-label="Go back"
            >
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="font-heading font-bold text-base sm:text-lg text-white leading-none">
                Order summary
              </h1>
              <span className="text-[10px] text-emerald-400 flex items-center space-x-1 mt-0.5">
                <ShieldCheck size={11} />
                <span>100% Buyer Protection · Encrypted Checkout</span>
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {isDirectBuy && cartItems.length > 0 && (
              <button
                type="button"
                onClick={handleSwitchToFullCart}
                className="px-3 py-1 rounded-full bg-[#FE2C55]/15 border border-[#FE2C55]/30 text-[11px] font-semibold text-[#FE2C55] hover:bg-[#FE2C55]/25 transition"
              >
                Checkout Cart ({cartItems.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          MAIN RESPONSIVE CHECKOUT GRID
          Mobile: TikTok Shop single stack + sticky bottom bar
          Desktop (lg+): Shopee / Lazada 12-col split with sticky Order Total
          ===================================================================== */}
      <form
        onSubmit={handlePlaceOrder}
        className="max-w-6xl mx-auto px-3 sm:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start"
      >
        {/* LEFT COLUMN (7 cols on Desktop): Address + Products + Payment */}
        <div className="lg:col-span-7 space-y-3">
          
          {/* 1. ADDRESS CARD (Shopee Envelope Strip + GPS Location + Manual Typing) */}
          <div className="rounded-2xl bg-[#121218] border border-white/[0.08] overflow-hidden shadow-lg">
            <div
              className="h-1 w-full opacity-90"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(45deg, #FE2C55 0px, #FE2C55 12px, transparent 12px, transparent 20px, #007DFE 20px, #007DFE 32px, transparent 32px, transparent 40px)'
              }}
            />

            <div
              onClick={() => setIsEditingAddress((v) => !v)}
              className="p-4 flex items-start justify-between gap-3 cursor-pointer hover:bg-white/[0.02] transition"
            >
              <div className="flex items-start space-x-2.5 min-w-0">
                <MapPin size={18} className="text-[#FE2C55] shrink-0 mt-0.5" />
                <div className="min-w-0 space-y-1">
                  {!addressMissing ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                        <span className="px-1.5 py-0.5 rounded bg-[#FE2C55]/15 border border-[#FE2C55]/30 text-[#FE2C55] text-[10px] font-bold">
                          {addressLabel}
                        </span>
                        <span className="font-bold text-white">{shippingDetails.fullName}</span>
                        <span className="text-neutral-400 text-xs">
                          · {formatMaskedPhone(shippingDetails.phone)}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-300 leading-snug line-clamp-2">
                        {shippingDetails.address}, {shippingDetails.city}
                        {shippingDetails.province ? `, ${shippingDetails.province}` : ''}
                        {shippingDetails.postalCode ? ` ${shippingDetails.postalCode}` : ''}
                      </p>
                    </>
                  ) : (
                    <div className="space-y-0.5">
                      <span className="text-xs sm:text-sm font-bold text-[#FE2C55] block">
                        Set Delivery Address
                      </span>
                      <span className="text-[11px] text-neutral-400 block">
                        Type your delivery details or tap Pin GPS Location
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-1 shrink-0 text-neutral-400 mt-0.5">
                <span className="text-[11px] font-semibold text-neutral-400">
                  {showAddressEditor ? 'Close' : 'Edit'}
                </span>
                <ChevronRight
                  size={15}
                  className={`transition-transform ${showAddressEditor ? 'rotate-90 text-[#FE2C55]' : ''}`}
                />
              </div>
            </div>

            {showAddressEditor && (
              <div className="px-4 pb-4 pt-3 border-t border-white/[0.07] bg-[#0c0c12] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setAddressLabel('Home')}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center space-x-1 border transition ${
                        addressLabel === 'Home'
                          ? 'bg-[#FE2C55]/15 border-[#FE2C55] text-white'
                          : 'bg-white/[0.03] border-white/10 text-neutral-400'
                      }`}
                    >
                      <Home size={11} />
                      <span>Home</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddressLabel('Workshop')}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center space-x-1 border transition ${
                        addressLabel === 'Workshop'
                          ? 'bg-[#FE2C55]/15 border-[#FE2C55] text-white'
                          : 'bg-white/[0.03] border-white/10 text-neutral-400'
                      }`}
                    >
                      <Wrench size={11} />
                      <span>Moto Shop</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingLocation}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#FE2C55]/15 hover:bg-[#FE2C55]/25 text-[#FE2C55] border border-[#FE2C55]/30 text-[11px] font-semibold transition"
                  >
                    <Navigation size={11} className={detectingLocation ? 'animate-spin' : ''} />
                    <span>{detectingLocation ? 'Detecting GPS...' : 'Use Current GPS Location'}</span>
                  </button>
                </div>

                {locationSuccess && (
                  <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] flex items-center space-x-1.5">
                    <Check size={13} />
                    <span>{locationSuccess}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <input
                      type="text"
                      placeholder="Recipient Full Name *"
                      value={shippingDetails.fullName}
                      onChange={(e) => setShippingDetails({ ...shippingDetails, fullName: e.target.value })}
                      className={`w-full px-3.5 py-2.5 bg-[#070709] border ${
                        errors.fullName ? 'border-[#FE2C55]' : 'border-white/10'
                      } rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]`}
                    />
                    {errors.fullName && (
                      <span className="text-[10px] text-[#FE2C55] mt-0.5 block">{errors.fullName}</span>
                    )}
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="Mobile Phone Number (e.g. 0917 123 4567) *"
                      value={shippingDetails.phone}
                      onChange={(e) => setShippingDetails({ ...shippingDetails, phone: e.target.value })}
                      className={`w-full px-3.5 py-2.5 bg-[#070709] border ${
                        errors.phone ? 'border-[#FE2C55]' : 'border-white/10'
                      } rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]`}
                    />
                    {errors.phone && (
                      <span className="text-[10px] text-[#FE2C55] mt-0.5 block">{errors.phone}</span>
                    )}
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="House/Unit No., Street, Subdivision, Barangay *"
                    value={shippingDetails.address}
                    onChange={(e) => setShippingDetails({ ...shippingDetails, address: e.target.value })}
                    className={`w-full px-3.5 py-2.5 bg-[#070709] border ${
                      errors.address ? 'border-[#FE2C55]' : 'border-white/10'
                    } rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]`}
                  />
                  {errors.address && (
                    <span className="text-[10px] text-[#FE2C55] mt-0.5 block">{errors.address}</span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    placeholder="City *"
                    value={shippingDetails.city}
                    onChange={(e) => setShippingDetails({ ...shippingDetails, city: e.target.value })}
                    className={`w-full px-3 py-2 bg-[#070709] border ${
                      errors.city ? 'border-[#FE2C55]' : 'border-white/10'
                    } rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]`}
                  />
                  <input
                    type="text"
                    placeholder="Province / NCR"
                    value={shippingDetails.province}
                    onChange={(e) => setShippingDetails({ ...shippingDetails, province: e.target.value })}
                    className="w-full px-3 py-2 bg-[#070709] border border-white/10 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]"
                  />
                  <input
                    type="text"
                    placeholder="Postal Code"
                    value={shippingDetails.postalCode}
                    onChange={(e) => setShippingDetails({ ...shippingDetails, postalCode: e.target.value })}
                    className="w-full px-3 py-2 bg-[#070709] border border-white/10 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]"
                  />
                </div>

                {!addressMissing && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setIsEditingAddress(false)}
                      className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition"
                    >
                      Done Editing
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. STORE & ORDER ITEMS CARD */}
          <div className="rounded-2xl bg-[#121218] border border-white/[0.08] p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <div className="flex items-center space-x-2">
                <span className="px-1.5 py-0.5 rounded bg-[#FE2C55] text-white font-black text-[9px] uppercase tracking-wider">
                  Mall
                </span>
                <Store size={14} className="text-neutral-300" />
                <span className="font-bold text-xs sm:text-sm text-white">R1 Moto Official Store</span>
              </div>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Ships from Mandaluyong
              </span>
            </div>

            {/* Product List */}
            <div className="divide-y divide-white/[0.06]">
              {itemsToCheckout.map((item) => {
                const originalUnit = Math.round(item.price * 1.15);
                return (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-contain rounded-xl bg-[#09090d] border border-white/10 p-1.5 shrink-0"
                    />

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <h3 className="text-xs sm:text-sm font-semibold text-white leading-snug line-clamp-2">
                        {item.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-white/[0.06] text-[10px] text-neutral-300">
                          {item.model || 'Standard Fitment'}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-500/10 text-[10px] text-emerald-400">
                          Authentic 100%
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-baseline space-x-1.5">
                          <span className="font-bold text-sm text-[#FE2C55] font-mono">
                            ₱{item.price.toLocaleString()}
                          </span>
                          <span className="text-[11px] text-neutral-500 line-through font-mono">
                            ₱{originalUnit.toLocaleString()}
                          </span>
                        </div>

                        <div className="inline-flex items-center border border-white/15 rounded-lg bg-[#09090d] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item, -1)}
                            className="w-7 h-7 flex items-center justify-center text-neutral-300 hover:bg-white/10 transition"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item, 1)}
                            className="w-7 h-7 flex items-center justify-center text-neutral-300 hover:bg-white/10 transition"
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Shipping Option Tier Selector */}
            <div className="space-y-2 pt-2 border-t border-white/[0.06]">
              <span className="text-[11px] font-semibold text-neutral-400 block">
                Shipping option
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShippingTier('standard')}
                  className={`p-3 rounded-xl border text-left transition flex items-start justify-between ${
                    shippingTier === 'standard'
                      ? 'bg-[#0e1513] border-emerald-500/60'
                      : 'bg-[#0c0c11] border-white/[0.08] hover:border-white/20'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-1.5 text-xs font-bold text-white">
                      <Truck size={13} className="text-emerald-400" />
                      <span>Standard Local</span>
                    </div>
                    <p className="text-[10px] text-neutral-400">Get in 2–3 days (J&T / LBC)</p>
                  </div>
                  <div className="text-right font-mono text-xs">
                    {qualifiesFreeShipping || selectedVoucher === 'FREE_SHIP' ? (
                      <div>
                        <span className="text-neutral-500 line-through text-[10px] block">₱96</span>
                        <span className="text-emerald-400 font-bold">Free</span>
                      </div>
                    ) : (
                      <span className="text-white font-semibold">₱96</span>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setShippingTier('express')}
                  className={`p-3 rounded-xl border text-left transition flex items-start justify-between ${
                    shippingTier === 'express'
                      ? 'bg-[#191015] border-[#FE2C55]/70'
                      : 'bg-[#0c0c11] border-white/[0.08] hover:border-white/20'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-1.5 text-xs font-bold text-white">
                      <Zap size={13} className="text-[#FE2C55]" />
                      <span>Priority Express</span>
                    </div>
                    <p className="text-[10px] text-neutral-400">Same / Next-Day Rider</p>
                  </div>
                  <div className="text-right font-mono text-xs text-white font-semibold">₱145</div>
                </button>
              </div>
            </div>

            {/* Message for Seller */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.06] text-xs">
              <span className="text-neutral-400 font-medium shrink-0">Message for seller:</span>
              <input
                type="text"
                placeholder="Optional note (e.g. call on arrival, wrap carefully)..."
                value={shippingDetails.notes}
                onChange={(e) => setShippingDetails({ ...shippingDetails, notes: e.target.value })}
                className="w-full text-right bg-transparent text-xs text-white placeholder-neutral-500 focus:outline-none"
              />
            </div>
          </div>

          {/* 3. PAYMENT METHOD CARD (TikTok Shop Style) */}
          <div className="rounded-2xl bg-[#121218] border border-white/[0.08] overflow-hidden">
            <div className="px-4 pt-4 pb-2 flex items-center justify-between">
              <h2 className="font-heading font-bold text-sm sm:text-base text-white">
                Payment method
              </h2>
              <span className="text-[11px] text-emerald-400 flex items-center space-x-1">
                <ShieldCheck size={12} />
                <span>Secure & Encrypted</span>
              </span>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {/* Option A: Cash on delivery */}
              <div className="px-4 py-3.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <CodBadge />
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs sm:text-sm font-medium text-white">Cash on delivery</span>
                      <Info size={13} className="text-neutral-500" />
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethodQuick"
                    checked={shippingDetails.paymentMethod === 'cod'}
                    onChange={() => setShippingDetails({ ...shippingDetails, paymentMethod: 'cod' })}
                    className="hidden"
                  />
                  <RadioDot selected={shippingDetails.paymentMethod === 'cod'} />
                </label>

                {shippingDetails.paymentMethod === 'cod' && (
                  <div className="mt-3 p-3 rounded-xl bg-[#0b0b10] border border-white/[0.07] space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400 flex items-center space-x-1.5">
                        <MapPin size={12} className="text-[#FE2C55]" />
                        <span>COD Drop-off Pin:</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleDetectLocation}
                        className="text-[11px] font-semibold text-[#FE2C55] hover:underline flex items-center space-x-1"
                      >
                        <Navigation size={11} />
                        <span>{detectingLocation ? 'Pinning...' : 'Pin GPS Location'}</span>
                      </button>
                    </div>
                    <p className="text-neutral-200 leading-snug">
                      {shippingDetails.address
                        ? `${shippingDetails.address}, ${shippingDetails.city}`
                        : 'Type your delivery address or tap Pin GPS Location above.'}
                    </p>
                    <p className="text-[11px] text-neutral-400">
                      Prepare <strong className="text-white font-mono">₱{grandTotal.toFixed(2)}</strong> cash upon courier delivery.
                    </p>
                  </div>
                )}
              </div>

              {/* Option B: GCash */}
              <div className="px-4 py-3.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <GCashBadge />
                    <div>
                      <div className="text-xs sm:text-sm font-medium text-white flex items-center space-x-2">
                        <span>GCash</span>
                        {gcashReferenceInput && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-mono">
                            Linked
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-neutral-400 block">
                        {gcashPhone ? `Mobile: ${formatMaskedPhone(gcashPhone)}` : 'Instant gateway redirect'}
                      </span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethodQuick"
                    checked={shippingDetails.paymentMethod === 'gcash'}
                    onChange={() => setShippingDetails({ ...shippingDetails, paymentMethod: 'gcash' })}
                    className="hidden"
                  />
                  <RadioDot selected={shippingDetails.paymentMethod === 'gcash'} />
                </label>

                {shippingDetails.paymentMethod === 'gcash' && (
                  <div className="mt-3 p-3 rounded-xl bg-[#09121e] border border-[#007DFE]/35 space-y-2.5 text-xs">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="GCash Mobile Number (0917...)"
                        value={gcashPhone}
                        onChange={(e) => setGcashPhone(e.target.value)}
                        className="flex-1 px-3 py-2 bg-[#070709] border border-[#007DFE]/35 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#007DFE]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowGCashModal(true)}
                        className="px-4 py-2 rounded-lg bg-[#007DFE] hover:bg-[#198cff] text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition shrink-0"
                      >
                        <ExternalLink size={12} />
                        <span>{gcashReferenceInput ? 'Re-authorize GCash' : 'Redirect to GCash'}</span>
                      </button>
                    </div>
                    {gcashReferenceInput && (
                      <div className="text-[11px] font-mono text-sky-300 flex items-center space-x-1.5">
                        <CheckCircle2 size={13} className="text-sky-400" />
                        <span>Authorized: {gcashReferenceInput}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Option C: Card / Bank Account */}
              <div className="px-4 py-3.5">
                <div
                  onClick={() =>
                    setShippingDetails({
                      ...shippingDetails,
                      paymentMethod: shippingDetails.paymentMethod === 'bank' ? 'bank' : 'card'
                    })
                  }
                  className="flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-start space-x-3">
                    <span className="inline-flex items-center justify-center w-7 h-5 rounded bg-white/10 border border-white/15 text-neutral-200 mt-0.5 shrink-0">
                      <CreditCard size={12} />
                    </span>
                    <div>
                      <span className="text-xs sm:text-sm font-medium text-white block">
                        {shippingDetails.paymentMethod === 'bank'
                          ? 'Bank account transfer'
                          : 'Add credit/debit card'}
                      </span>
                      <CardMiniIcons activeBrand={activeCardBrand} />
                    </div>
                  </div>
                  {shippingDetails.paymentMethod === 'card' || shippingDetails.paymentMethod === 'bank' ? (
                    <RadioDot selected={true} />
                  ) : (
                    <ChevronRight size={16} className="text-neutral-500" />
                  )}
                </div>

                {/* Card Input Fields */}
                {shippingDetails.paymentMethod === 'card' && (
                  <div className="mt-3 p-3.5 rounded-xl bg-[#0b0b10] border border-white/10 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-neutral-300">Card Details</span>
                      <button
                        type="button"
                        onClick={() => setShippingDetails({ ...shippingDetails, paymentMethod: 'bank' })}
                        className="text-[11px] text-[#FE2C55] hover:underline"
                      >
                        Switch to Bank Transfer
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Card Number (0000 0000 0000 0000)"
                      value={cardDetails.cardNumber}
                      onChange={(e) => handleCardNumberChange(e.target.value)}
                      className="w-full px-3 py-2 bg-[#070709] border border-white/10 rounded-lg text-xs text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Name on Card"
                        value={cardDetails.cardHolder}
                        onChange={(e) => setCardDetails({ ...cardDetails, cardHolder: e.target.value })}
                        className="px-3 py-2 bg-[#070709] border border-white/10 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]"
                      />
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardDetails.expiry}
                        onChange={(e) => handleExpiryChange(e.target.value)}
                        className="px-3 py-2 bg-[#070709] border border-white/10 rounded-lg text-xs text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]"
                      />
                      <input
                        type="password"
                        maxLength={4}
                        placeholder="CVV"
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        className="px-3 py-2 bg-[#070709] border border-white/10 rounded-lg text-xs text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]"
                      />
                    </div>
                  </div>
                )}

                {/* Bank Transfer Input Fields + Official Copyable Corporate Accounts */}
                {shippingDetails.paymentMethod === 'bank' && (
                  <div className="mt-3 p-3.5 rounded-xl bg-[#091410] border border-emerald-500/30 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-emerald-400">
                        Bank Account Transfer (Type Your Details)
                      </span>
                      <button
                        type="button"
                        onClick={() => setShippingDetails({ ...shippingDetails, paymentMethod: 'card' })}
                        className="text-[11px] text-neutral-400 hover:text-white underline"
                      >
                        Switch to Card
                      </button>
                    </div>

                    {/* Quick Copy Official Accounts */}
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: 'BDO', acct: '0041-8802-9912' },
                        { label: 'BPI', acct: '2849-0145-88' }
                      ].map((b) => (
                        <div
                          key={b.label}
                          className="p-2 rounded-lg bg-black/40 border border-white/10 flex items-center justify-between"
                        >
                          <div>
                            <span className="text-[10px] font-bold text-white block">{b.label}</span>
                            <span className="text-[10px] font-mono text-neutral-400">{b.acct}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopy(b.label, b.acct)}
                            className="p-1 rounded hover:bg-white/10 text-emerald-400"
                            title="Copy account number"
                          >
                            {copiedText === b.label ? <Check size={12} /> : <Copy size={12} />}
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={bankDetails.bankName}
                        onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                        className="w-full px-3 py-2 bg-[#070709] border border-emerald-500/30 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-400"
                      >
                        <option value="BDO Unibank (Acct: 0041-8802-9912)">BDO Unibank (0041-8802-9912)</option>
                        <option value="BPI (Acct: 2849-0145-88)">BPI (2849-0145-88)</option>
                        <option value="UnionBank">UnionBank of the Philippines</option>
                        <option value="Metrobank">Metrobank</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Your Account Holder Name *"
                        value={bankDetails.accountHolderName}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                        className="w-full px-3 py-2 bg-[#070709] border border-emerald-500/30 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
                      />
                      <input
                        type="text"
                        placeholder="Your Account No. / Last 4 digits"
                        value={bankDetails.accountNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                        className="w-full px-3 py-2 bg-[#070709] border border-emerald-500/30 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
                      />
                      <input
                        type="text"
                        placeholder="Transfer / Deposit Reference No."
                        value={bankDetails.transactionRef}
                        onChange={(e) => setBankDetails({ ...bankDetails, transactionRef: e.target.value })}
                        className="w-full px-3 py-2 bg-[#070709] border border-emerald-500/30 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>
                )}

                {/* Maya Input */}
                {shippingDetails.paymentMethod === 'maya' && (
                  <div className="mt-3 p-3 rounded-xl bg-[#08150f] border border-[#00B14F]/30 space-y-2 text-xs">
                    <span className="text-[11px] font-semibold text-[#00B14F] block">Maya Wallet Checkout</span>
                    <input
                      type="text"
                      placeholder="Maya Mobile Number (e.g. 0917 123 4567)"
                      value={mayaPhone}
                      onChange={(e) => setMayaPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-[#070709] border border-[#00B14F]/30 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#00B14F]"
                    />
                  </div>
                )}
              </div>

              {/* View All Payment Methods Row */}
              <button
                type="button"
                onClick={() => setShowPaymentSheet(true)}
                className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-white/[0.03] transition"
              >
                <span className="text-xs sm:text-sm font-bold text-white">
                  View 5 payment methods
                </span>
                <div className="flex items-center space-x-1.5">
                  <GCashBadge />
                  <MayaBadge />
                  <BankBadge />
                  <CodBadge />
                  <ChevronRight size={16} className="text-neutral-400 ml-1" />
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* ===================================================================
            RIGHT COLUMN (5 cols on Desktop): Vouchers + Protection + Order Total
            =================================================================== */}
        <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-32">
          
          {/* 1. VOUCHER & PROMO CODE CARD */}
          <div className="rounded-2xl bg-[#121218] border border-white/[0.08] p-4 space-y-3">
            <button
              type="button"
              onClick={() => setShowVoucherModal(true)}
              className="w-full flex items-center justify-between text-left group"
            >
              <div className="flex items-center space-x-2">
                <Ticket size={17} className="text-[#FE2C55]" />
                <span className="text-xs sm:text-sm font-bold text-white">R1 Shop Vouchers</span>
              </div>
              <div className="flex items-center space-x-1.5">
                {voucherDiscount > 0 ? (
                  <span className="px-2 py-0.5 rounded bg-[#FE2C55]/15 border border-[#FE2C55]/30 text-[#FE2C55] text-[11px] font-bold font-mono">
                    -₱{voucherDiscount.toFixed(0)} Applied
                  </span>
                ) : selectedVoucher === 'FREE_SHIP' ? (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
                    Free Shipping
                  </span>
                ) : (
                  <span className="text-xs text-neutral-400 group-hover:text-white transition">Select</span>
                )}
                <ChevronRight size={15} className="text-neutral-500" />
              </div>
            </button>

            {/* Quick Promo Code Entry */}
            <div className="flex items-center gap-2 pt-2 border-t border-white/[0.06]">
              <input
                type="text"
                placeholder="Enter promo code (e.g. R1VIP)"
                value={promoCodeInput}
                onChange={(e) => setPromoCodeInput(e.target.value)}
                className="flex-1 px-3 py-2 bg-[#070709] border border-white/10 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FE2C55]"
              />
              <button
                type="button"
                onClick={handleApplyPromoCode}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-[#FE2C55] text-white font-bold text-xs transition"
              >
                Apply
              </button>
            </div>
            {promoFeedback && (
              <p className="text-[11px] text-[#FE2C55] font-medium">{promoFeedback}</p>
            )}
          </div>

          {/* 2. PROTECTION PREMIUM TOGGLE CARD */}
          <label className="rounded-2xl bg-[#121218] border border-white/[0.08] p-4 flex items-center justify-between cursor-pointer hover:bg-white/[0.02] transition">
            <div className="flex items-start space-x-2.5 pr-3">
              <ShieldCheck size={17} className="text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs sm:text-sm font-semibold text-white flex items-center space-x-1.5">
                  <span>Protection premium</span>
                  <Info size={12} className="text-neutral-500" />
                </div>
                <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                  Transit damage coverage & instant parts replacement guarantee
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2.5 shrink-0">
              <span className="text-xs font-mono font-semibold text-white">
                ₱{Math.max(18, Math.round(merchandiseSubtotal * 0.015)).toFixed(2)}
              </span>
              <input
                type="checkbox"
                checked={protectionEnabled}
                onChange={(e) => setProtectionEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#FE2C55] rounded cursor-pointer"
              />
            </div>
          </label>

          {/* 3. ORDER SUMMARY BREAKDOWN + DESKTOP PLACE ORDER CARD */}
          <div className="rounded-2xl bg-[#121218] border border-white/[0.08] overflow-hidden shadow-xl">
            <div className="p-4 space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between items-center text-neutral-300">
                <span>Merchandise subtotal</span>
                <span className="font-mono text-white">₱{merchandiseSubtotal.toFixed(2)}</span>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShippingBreakdownOpen((v) => !v)}
                  className="w-full flex justify-between items-center text-white font-semibold py-0.5"
                >
                  <span className="flex items-center space-x-1">
                    <span>Shipping subtotal</span>
                    {shippingBreakdownOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </span>
                  <span className="font-mono">₱{shippingSubtotal.toFixed(2)}</span>
                </button>

                {shippingBreakdownOpen && (
                  <div className="mt-2 pl-2 space-y-1.5 text-xs text-neutral-400 border-l border-white/10">
                    <div className="flex justify-between">
                      <span>Shipping fee</span>
                      <span className="font-mono text-neutral-200">₱{baseShippingFee.toFixed(2)}</span>
                    </div>
                    {shippingDiscount > 0 && (
                      <div className="flex justify-between">
                        <span>Shipping discount</span>
                        <span className="font-mono text-[#FE2C55]">- ₱{shippingDiscount.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {voucherDiscount > 0 && (
                <div className="flex justify-between items-center text-xs text-neutral-300">
                  <span>Shop voucher discount</span>
                  <span className="font-mono text-[#FE2C55]">- ₱{voucherDiscount.toFixed(2)}</span>
                </div>
              )}

              {protectionEnabled && (
                <div className="flex justify-between items-center text-white font-medium">
                  <span>Protection premium</span>
                  <span className="font-mono">₱{protectionFee.toFixed(2)}</span>
                </div>
              )}

              <div className="pt-3 border-t border-white/[0.08] flex justify-between items-center">
                <span className="font-heading font-bold text-sm sm:text-base text-white">
                  Total ({totalUnits} {totalUnits === 1 ? 'item' : 'items'})
                </span>
                <span className="font-mono font-black text-xl text-[#FE2C55]">
                  ₱{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Savings Highlight Banner */}
            {totalSavings > 0 && (
              <div className="bg-[#FE2C55]/15 border-y border-[#FE2C55]/20 py-2 px-4 flex items-center space-x-1.5 text-xs font-semibold text-[#ff7590]">
                <Smile size={14} className="shrink-0 text-[#FE2C55]" />
                <span>Congrats! You're saving ₱{totalSavings.toFixed(2)} on this order.</span>
              </div>
            )}

            {/* Desktop Place Order Action + Terms */}
            <div className="hidden lg:block p-4 space-y-3 bg-[#0f0f15]">
              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#FE2C55] hover:bg-[#ff3b61] active:scale-[0.99] text-white transition shadow-xl shadow-rose-950/60 flex flex-col items-center justify-center leading-tight"
              >
                <span className="font-heading font-bold text-sm">Place order</span>
                <span className="text-[11px] text-rose-100/90 font-medium mt-0.5">
                  Voucher expires in {formatCountdown(secondsLeft)} {qualifiesFreeShipping ? '| Free shipping' : ''}
                </span>
              </button>

              <p className="text-[10px] text-neutral-400 leading-relaxed text-center">
                By placing an order, you agree to the{' '}
                <span className="text-white font-semibold">R1 Moto Terms of Use and Sale</span> and
                acknowledge our <span className="text-white font-semibold">Privacy Policy</span>.
              </p>
            </div>
          </div>
        </div>

        {/* ===================================================================
            MOBILE-ONLY STICKY BOTTOM ACTION BAR
            =================================================================== */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0d0d12]/95 backdrop-blur-md border-t border-white/10 shadow-2xl">
          {totalSavings > 0 && (
            <div className="bg-[#FE2C55]/15 border-b border-[#FE2C55]/20 py-1.5 px-4">
              <div className="flex items-center space-x-1.5 text-[11px] font-semibold text-[#ff7590]">
                <Smile size={13} className="shrink-0 text-[#FE2C55]" />
                <span>Congrats! You're saving ₱{totalSavings.toFixed(2)} on this order.</span>
              </div>
            </div>
          )}

          <div className="px-4 py-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-heading font-bold text-sm text-white">
                Total ({totalUnits} {totalUnits === 1 ? 'item' : 'items'})
              </span>
              <span className="font-mono font-black text-lg text-[#FE2C55]">
                ₱{grandTotal.toFixed(2)}
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#FE2C55] hover:bg-[#ff3b61] active:scale-[0.99] text-white transition shadow-xl shadow-rose-950/60 flex flex-col items-center justify-center leading-tight"
            >
              <span className="font-heading font-bold text-sm">Place order</span>
              <span className="text-[10px] text-rose-100/90 font-medium mt-0.5">
                Voucher expires in {formatCountdown(secondsLeft)} {qualifiesFreeShipping ? '| Free shipping' : ''}
              </span>
            </button>
          </div>
        </div>
      </form>

      {/* =====================================================================
          MODAL 1: "Payment method" BOTTOM SHEET
          ===================================================================== */}
      {showPaymentSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={() => setShowPaymentSheet(false)}
        >
          <div
            className="w-full max-w-lg bg-[#14141b] border border-white/15 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-5 pb-3 border-b border-white/[0.07] relative text-center">
              <h3 className="font-heading font-bold text-base text-white">Payment method</h3>
              <button
                type="button"
                onClick={() => setShowPaymentSheet(false)}
                className="absolute right-4 top-4 p-1.5 rounded-full hover:bg-white/10 text-neutral-400 hover:text-white transition"
              >
                <X size={20} />
              </button>
              <div className="mt-1 inline-flex items-center space-x-1 text-[11px] text-emerald-400 font-medium">
                <ShieldCheck size={13} />
                <span>Your information is secure and encrypted</span>
                <ChevronRight size={12} />
              </div>
            </div>

            <div className="divide-y divide-white/[0.06] max-h-[60vh] overflow-y-auto px-5">
              {/* GCash */}
              <label
                onClick={() => setShippingDetails({ ...shippingDetails, paymentMethod: 'gcash' })}
                className="py-4 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <GCashBadge />
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-white">
                      GCash {gcashPhone ? `(${formatMaskedPhone(gcashPhone)})` : ''}
                    </div>
                    <span className="text-[11px] text-neutral-400">
                      Instant e-wallet payment gateway redirect
                    </span>
                  </div>
                </div>
                <RadioDot selected={shippingDetails.paymentMethod === 'gcash'} />
              </label>

              {/* Credit/Debit Card */}
              <div
                onClick={() => {
                  setShippingDetails({ ...shippingDetails, paymentMethod: 'card' });
                  setShowPaymentSheet(false);
                }}
                className="py-4 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-start space-x-3">
                  <span className="inline-flex items-center justify-center w-7 h-5 rounded bg-white/10 border border-white/15 text-neutral-200 mt-0.5">
                    <CreditCard size={12} />
                  </span>
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-white">Add credit/debit card</div>
                    <CardMiniIcons activeBrand={activeCardBrand} />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {shippingDetails.paymentMethod === 'card' && <RadioDot selected={true} />}
                  <ChevronRight size={16} className="text-neutral-500" />
                </div>
              </div>

              {/* Maya */}
              <label
                onClick={() => setShippingDetails({ ...shippingDetails, paymentMethod: 'maya' })}
                className="py-4 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <MayaBadge />
                  <span className="text-xs sm:text-sm font-semibold text-white">Maya</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-[#FE2C55]">Link</span>
                  <RadioDot selected={shippingDetails.paymentMethod === 'maya'} />
                </div>
              </label>

              {/* Bank account */}
              <div
                onClick={() => {
                  setShippingDetails({ ...shippingDetails, paymentMethod: 'bank' });
                  setShowPaymentSheet(false);
                }}
                className="py-4 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <BankBadge />
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-white">Bank account</div>
                    <span className="text-[11px] text-neutral-400">
                      BDO, BPI, UnionBank, Metrobank (Type transfer details)
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {shippingDetails.paymentMethod === 'bank' && <RadioDot selected={true} />}
                  <ChevronRight size={16} className="text-neutral-500" />
                </div>
              </div>

              {/* Cash on delivery */}
              <label
                onClick={() => setShippingDetails({ ...shippingDetails, paymentMethod: 'cod' })}
                className="py-4 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <CodBadge />
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs sm:text-sm font-semibold text-white">Cash on delivery</span>
                    <Info size={13} className="text-neutral-500" />
                  </div>
                </div>
                <RadioDot selected={shippingDetails.paymentMethod === 'cod'} />
              </label>
            </div>

            <div className="p-5 pt-3 border-t border-white/[0.08] bg-[#101016] space-y-3 text-center">
              {totalSavings > 0 && (
                <p className="text-xs font-semibold text-[#ff7590]">
                  Congrats! You're saving ₱{totalSavings.toFixed(2)} on this order.
                </p>
              )}
              <button
                type="button"
                onClick={() => setShowPaymentSheet(false)}
                className="w-full py-3.5 rounded-full bg-[#FE2C55] hover:bg-[#ff3b61] text-white font-heading font-bold text-sm transition shadow-lg shadow-rose-950/50"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: VOUCHERS SELECTOR (Shopee / TikTok Perforated Ticket Cards)
          ===================================================================== */}
      {showVoucherModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={() => setShowVoucherModal(false)}
        >
          <div
            className="w-full max-w-lg bg-[#14141b] border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="font-heading font-bold text-base text-white flex items-center space-x-2">
                <Ticket size={18} className="text-[#FE2C55]" />
                <span>Select R1 Moto Voucher</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowVoucherModal(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-neutral-400"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              {[
                {
                  id: 'AUTO_PROMO',
                  badge: '10% OFF + Free Ship',
                  title: 'R1 Flash Performance Deal (Up to ₱250 Off)',
                  sub: `Min. spend ₱1,000 · Expires in ${formatCountdown(secondsLeft)}`,
                  accent: 'border-[#FE2C55] bg-[#FE2C55]/10',
                  tagBg: 'bg-[#FE2C55]'
                },
                {
                  id: 'CODE_R1VIP',
                  badge: '12% OFF VIP',
                  title: 'R1 Rider VIP Discount (Up to ₱350 Off)',
                  sub: 'Valid on CVT pulleys, clutch & ceramic brake pads',
                  accent: 'border-amber-500 bg-amber-500/10',
                  tagBg: 'bg-amber-600'
                },
                {
                  id: 'FREE_SHIP',
                  badge: 'Free Shipping',
                  title: 'Free Standard Express Delivery (₱96 Off)',
                  sub: 'No minimum spend required',
                  accent: 'border-emerald-500 bg-emerald-500/10',
                  tagBg: 'bg-emerald-600'
                }
              ].map((v) => {
                const active = selectedVoucher === v.id;
                return (
                  <label
                    key={v.id}
                    onClick={() => setSelectedVoucher(v.id)}
                    className={`relative p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition ${
                      active ? v.accent : 'bg-white/[0.02] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <span className={`px-2 py-0.5 rounded ${v.tagBg} text-white text-[10px] font-bold uppercase`}>
                        {v.badge}
                      </span>
                      <div className="text-xs font-bold text-white mt-1.5">{v.title}</div>
                      <div className="text-[11px] text-neutral-400">{v.sub}</div>
                    </div>
                    <RadioDot selected={active} />
                  </label>
                );
              })}

              <label
                onClick={() => setSelectedVoucher('NONE')}
                className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition ${
                  selectedVoucher === 'NONE'
                    ? 'bg-white/10 border-white/40'
                    : 'bg-white/[0.02] border-white/10'
                }`}
              >
                <span className="text-xs font-medium text-neutral-300">Do not use a voucher</span>
                <RadioDot selected={selectedVoucher === 'NONE'} />
              </label>
            </div>

            <button
              type="button"
              onClick={() => setShowVoucherModal(false)}
              className="w-full py-3 rounded-full bg-[#FE2C55] hover:bg-[#ff3b61] text-white font-bold text-sm transition"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: GCASH REDIRECT AUTHORIZATION GATEWAY MODAL
          ===================================================================== */}
      {showGCashModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1626] border border-[#007DFE]/40 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl relative text-neutral-100">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-[#007DFE]/15 border border-[#007DFE]/35 text-[#007DFE] flex items-center justify-center mx-auto font-black text-2xl">
                G
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-sky-400 font-bold block">
                GCash Online Checkout Gateway
              </span>
              <h3 className="font-heading font-black text-xl text-white uppercase">
                Authorize GCash Payment
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Authorizing <strong className="text-white font-mono text-sm">₱{grandTotal.toFixed(2)}</strong> to{' '}
                <strong>R1 MOTO PERFORMANCE CORP</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
              <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">
                Confirm GCash Mobile Number
              </label>
              <input
                type="text"
                value={gcashPhone}
                onChange={(e) => setGcashPhone(e.target.value)}
                placeholder="0917 123 4567"
                className="w-full px-4 py-3 bg-[#070b12] border border-[#007DFE]/40 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-sky-400"
              />
              <span className="text-[10px] text-neutral-500 block">
                You will be redirected back with a verified transaction token.
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={gcashRedirecting}
                onClick={handleGCashRedirect}
                className="w-full py-3.5 bg-[#007DFE] hover:bg-[#198cff] text-white font-bold text-xs uppercase tracking-wider rounded-full transition shadow-xl flex items-center justify-center space-x-2"
              >
                {gcashRedirecting ? (
                  <>
                    <Zap size={14} className="animate-spin" />
                    <span>Redirecting to GCash...</span>
                  </>
                ) : (
                  <>
                    <ExternalLink size={14} />
                    <span>Pay ₱{grandTotal.toFixed(2)} via GCash</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowGCashModal(false)}
                className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white font-bold text-xs uppercase tracking-wider rounded-full transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
