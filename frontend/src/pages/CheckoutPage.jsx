import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { 
  ShoppingBag, 
  CreditCard, 
  Truck, 
  ShieldCheck, 
  ArrowLeft, 
  CheckCircle2, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  Plus, 
  Minus, 
  Trash2,
  Package,
  Clock,
  Zap,
  Navigation,
  ExternalLink,
  Building,
  Check,
  AlertCircle,
  QrCode
} from 'lucide-react';

export default function CheckoutPage() {
  const { 
    cartItems, 
    checkoutItem, 
    clearCheckoutItem, 
    clearCart,
    updateQuantity,
    removeFromCart
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Mode: if checkoutItem exists (from Buy Now direct button), checkout just that item.
  // Otherwise, checkout all items from the cart.
  const isDirectBuy = !!checkoutItem;
  const itemsToCheckout = isDirectBuy ? [checkoutItem] : cartItems;

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderReference, setOrderReference] = useState('');
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationSuccess, setLocationSuccess] = useState('');
  const [showGCashModal, setShowGCashModal] = useState(false);
  const [gcashRedirecting, setGcashRedirecting] = useState(false);
  const [gcashPhone, setGcashPhone] = useState(user?.phone || '');
  const [gcashReferenceInput, setGcashReferenceInput] = useState('');

  // Bank transfer customer input details
  const [bankDetails, setBankDetails] = useState({
    bankName: 'BDO Unibank',
    accountHolderName: '',
    accountNumber: '',
    transactionRef: ''
  });

  // Shipping & Contact Form State
  const [shippingDetails, setShippingDetails] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: 'Metro Manila',
    province: 'NCR',
    postalCode: '',
    paymentMethod: 'cod', // 'cod' or 'gcash' or 'bank'
    notes: ''
  });

  const [errors, setErrors] = useState({});

  // Calculations
  const subtotal = itemsToCheckout.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const shippingFee = subtotal >= 3000 ? 0 : 150; // Free shipping promo over ₱3,000
  const grandTotal = subtotal + shippingFee;

  const handleQtyChange = (delta) => {
    if (isDirectBuy) {
      const newQty = Math.max(1, checkoutItem.quantity + delta);
      checkoutItem.quantity = newQty;
    }
  };

  const handleSwitchToFullCart = () => {
    clearCheckoutItem();
  };

  // Browser Geolocation / GPS Auto-detect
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
          // Reverse geocode using OpenStreetMap Nominatim
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          if (data && data.address) {
            const road = data.address.road || data.address.suburb || data.address.neighbourhood || '';
            const city = data.address.city || data.address.municipality || data.address.town || 'Metro Manila';
            const state = data.address.state || data.address.region || 'NCR';
            const postcode = data.address.postcode || '';

            setShippingDetails(prev => ({
              ...prev,
              address: road ? `${road}, ${data.display_name.split(',')[0]}` : prev.address || data.display_name,
              city: city,
              province: state,
              postalCode: postcode || prev.postalCode
            }));
            setLocationSuccess('Location coordinates pinned successfully!');
          } else {
            setShippingDetails(prev => ({
              ...prev,
              address: prev.address || `GPS Pin: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
            }));
            setLocationSuccess('GPS coordinates captured.');
          }
        } catch {
          setShippingDetails(prev => ({
            ...prev,
            address: prev.address || `Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`
          }));
          setLocationSuccess('GPS Pin detected.');
        } finally {
          setDetectingLocation(false);
          setTimeout(() => setLocationSuccess(''), 4000);
        }
      },
      (error) => {
        setDetectingLocation(false);
        alert('Could not retrieve your location. You can type your delivery address manually.');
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
      alert(`GCash Payment Authorized! Reference #${generatedRef} recorded.`);
    }, 2200);
  };

  const validate = () => {
    const errs = {};
    if (!shippingDetails.fullName.trim()) errs.fullName = 'Full Name is required';
    if (!shippingDetails.phone.trim()) errs.phone = 'Mobile Phone is required';
    if (!shippingDetails.address.trim()) errs.address = 'Delivery Address is required';
    if (!shippingDetails.city.trim()) errs.city = 'City is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (itemsToCheckout.length === 0) {
      alert('Your checkout list is empty.');
      return;
    }

    const ref = 'R1-' + Math.floor(100000 + Math.random() * 900000);
    setOrderReference(ref);
    setOrderPlaced(true);

    // Save order history in localStorage for user convenience
    try {
      const existingOrders = JSON.parse(localStorage.getItem('r1_customer_orders') || '[]');
      existingOrders.unshift({
        reference: ref,
        date: new Date().toISOString(),
        items: itemsToCheckout,
        total: grandTotal,
        paymentMethod: shippingDetails.paymentMethod,
        shipping: shippingDetails,
        bankDetails: shippingDetails.paymentMethod === 'bank' ? bankDetails : null,
        gcashReference: shippingDetails.paymentMethod === 'gcash' ? (gcashReferenceInput || 'GCASH-PENDING') : null
      });
      localStorage.setItem('r1_customer_orders', JSON.stringify(existingOrders));
    } catch (e) {
      console.error(e);
    }

    // Clear checkout item or cart accordingly
    if (isDirectBuy) {
      clearCheckoutItem();
    } else {
      clearCart();
    }
  };

  // 1. Order Placed Confirmation Screen
  if (orderPlaced) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-2xl">
          <CheckCircle2 size={44} />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 font-bold">
            Order Confirmed & Placed
          </span>
          <h1 className="font-heading font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
            Thank You For Your Order!
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-lg mx-auto leading-relaxed">
            Your high-performance motorcycle parts are being prepared for testing and express dispatch from our Mandaluyong hub.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 max-w-md mx-auto inline-block">
          <span className="text-[11px] font-mono text-neutral-400 block">Order Reference No:</span>
          <span className="text-xl font-heading font-black text-rose-500 tracking-wider font-mono">
            {orderReference}
          </span>
        </div>

        <div className="max-w-md mx-auto p-6 rounded-2xl bg-[#0f0f15] border border-white/10 text-left space-y-3 text-xs">
          <div className="flex justify-between border-b border-white/10 pb-2">
            <span className="text-neutral-400">Recipient:</span>
            <span className="text-white font-medium">{shippingDetails.fullName}</span>
          </div>
          <div className="flex justify-between border-b border-white/10 pb-2">
            <span className="text-neutral-400">Delivery Address:</span>
            <span className="text-white font-medium text-right max-w-[200px] truncate">{shippingDetails.address}, {shippingDetails.city}</span>
          </div>
          <div className="flex justify-between border-b border-white/10 pb-2">
            <span className="text-neutral-400">Payment Option:</span>
            <span className="text-white uppercase font-mono font-bold">
              {shippingDetails.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : shippingDetails.paymentMethod === 'gcash' ? 'GCash' : 'Bank Transfer'}
            </span>
          </div>
          <div className="flex justify-between pt-1">
            <span className="text-white font-bold uppercase">Total Amount:</span>
            <span className="text-rose-400 font-black font-mono text-base">₱{grandTotal.toLocaleString()}</span>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap justify-center gap-4">
          <Link
            to="/catalog"
            className="px-8 py-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-rose-950 flex items-center space-x-2"
          >
            <ShoppingBag size={15} />
            <span>Continue Shopping</span>
          </Link>
          <Link
            to="/home"
            className="px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition"
          >
            <span>Return to Home</span>
          </Link>
        </div>
      </div>
    );
  }

  // 2. Empty Checkout State
  if (itemsToCheckout.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-20 h-20 rounded-2xl bg-white/[0.03] border border-white/10 text-neutral-500 flex items-center justify-center mx-auto">
          <ShoppingBag size={36} />
        </div>
        <div className="space-y-2">
          <h2 className="font-heading font-black text-2xl text-white uppercase">Your Checkout is Empty</h2>
          <p className="text-xs text-neutral-400">
            You don't have any items ready for checkout. Browse our products catalog and select a part to buy or add to your cart.
          </p>
        </div>
        <div className="pt-2">
          <Link
            to="/catalog"
            className="inline-flex items-center space-x-2 px-7 py-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-rose-950"
          >
            <Package size={15} />
            <span>Explore Products</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-neutral-100">
      
      {/* Header Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 text-[11px] font-mono text-rose-500 uppercase tracking-widest font-bold">
            <CreditCard size={14} />
            <span>SECURE CHECKOUT</span>
          </div>
          <h1 className="font-heading font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
            Order Checkout
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to="/catalog"
            className="text-xs text-neutral-400 hover:text-white flex items-center space-x-1.5 transition"
          >
            <ArrowLeft size={14} />
            <span>Back to Products</span>
          </Link>
          {isDirectBuy && cartItems.length > 0 && (
            <button
              onClick={handleSwitchToFullCart}
              className="text-xs text-rose-400 hover:underline font-mono"
            >
              Checkout Full Cart ({cartItems.length} items) instead
            </button>
          )}
        </div>
      </div>

      {isDirectBuy && (
        <div className="p-3.5 rounded-2xl bg-rose-600/10 border border-rose-500/20 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            <span>You are buying <strong>{checkoutItem.name}</strong> directly.</span>
          </div>
          {cartItems.length > 0 && (
            <button
              onClick={handleSwitchToFullCart}
              className="text-xs font-bold underline hover:text-white"
            >
              Switch to All Cart Items
            </button>
          )}
        </div>
      )}

      {/* Main Grid: Form Left, Order Summary Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form: Delivery & Payment Details */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handlePlaceOrder} className="space-y-6">
            
            {/* Delivery Address Card with GPS Pin Button */}
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0f0f15] border border-white/10 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center space-x-2.5 text-white font-heading font-bold text-base uppercase">
                  <MapPin size={18} className="text-rose-500" />
                  <span>Delivery Information</span>
                </div>

                {/* Geolocation Button */}
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={detectingLocation}
                  className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-mono font-semibold transition active:scale-95"
                >
                  <Navigation size={13} className={detectingLocation ? 'animate-spin' : ''} />
                  <span>{detectingLocation ? 'Pinning GPS Location...' : 'Use My Current Location'}</span>
                </button>
              </div>

              {locationSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center space-x-2">
                  <Check size={14} />
                  <span>{locationSuccess} (You can edit or type more details below)</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mark Santos"
                    value={shippingDetails.fullName}
                    onChange={(e) => setShippingDetails({ ...shippingDetails, fullName: e.target.value })}
                    className={`w-full px-4 py-2.5 bg-[#08080b] border ${errors.fullName ? 'border-rose-500' : 'border-white/10'} rounded-xl text-xs text-white focus:outline-none focus:border-rose-500`}
                  />
                  {errors.fullName && <span className="text-[10px] text-rose-500 mt-0.5 block">{errors.fullName}</span>}
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                    Mobile Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 0917 123 4567"
                    value={shippingDetails.phone}
                    onChange={(e) => setShippingDetails({ ...shippingDetails, phone: e.target.value })}
                    className={`w-full px-4 py-2.5 bg-[#08080b] border ${errors.phone ? 'border-rose-500' : 'border-white/10'} rounded-xl text-xs text-white focus:outline-none focus:border-rose-500`}
                  />
                  {errors.phone && <span className="text-[10px] text-rose-500 mt-0.5 block">{errors.phone}</span>}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                  Email Address (For Shipping Updates)
                </label>
                <input
                  type="email"
                  placeholder="rider@example.com"
                  value={shippingDetails.email}
                  onChange={(e) => setShippingDetails({ ...shippingDetails, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#08080b] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold">
                    Complete Street Address / Unit No. *
                  </label>
                  <span className="text-[10px] text-neutral-500">Auto-fill via GPS or type manually</span>
                </div>
                <input
                  type="text"
                  required
                  placeholder="House/Unit #, Street, Barangay"
                  value={shippingDetails.address}
                  onChange={(e) => setShippingDetails({ ...shippingDetails, address: e.target.value })}
                  className={`w-full px-4 py-2.5 bg-[#08080b] border ${errors.address ? 'border-rose-500' : 'border-white/10'} rounded-xl text-xs text-white focus:outline-none focus:border-rose-500`}
                />
                {errors.address && <span className="text-[10px] text-rose-500 mt-0.5 block">{errors.address}</span>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                    City / Municipality *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Quezon City / Mandaluyong"
                    value={shippingDetails.city}
                    onChange={(e) => setShippingDetails({ ...shippingDetails, city: e.target.value })}
                    className={`w-full px-4 py-2.5 bg-[#08080b] border ${errors.city ? 'border-rose-500' : 'border-white/10'} rounded-xl text-xs text-white focus:outline-none focus:border-rose-500`}
                  />
                  {errors.city && <span className="text-[10px] text-rose-500 mt-0.5 block">{errors.city}</span>}
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                    Province / Region
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Metro Manila / Rizal"
                    value={shippingDetails.province}
                    onChange={(e) => setShippingDetails({ ...shippingDetails, province: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#08080b] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 1550"
                    value={shippingDetails.postalCode}
                    onChange={(e) => setShippingDetails({ ...shippingDetails, postalCode: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#08080b] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                  Special Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Notes for the courier (e.g., landmark near motorcycle shop, call upon arrival)..."
                  value={shippingDetails.notes}
                  onChange={(e) => setShippingDetails({ ...shippingDetails, notes: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#08080b] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                ></textarea>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0f0f15] border border-white/10 shadow-xl space-y-5">
              <div className="flex items-center space-x-2.5 text-white font-heading font-bold text-base uppercase border-b border-white/10 pb-4">
                <CreditCard size={18} className="text-rose-500" />
                <span>Payment Method Details</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                  shippingDetails.paymentMethod === 'cod' 
                    ? 'bg-gradient-to-b from-rose-950/30 to-[#12121a] border-rose-500 text-white shadow-lg' 
                    : 'bg-white/[0.02] border-white/10 text-neutral-400 hover:border-white/20'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-xs uppercase text-white flex items-center space-x-1.5">
                      <Truck size={14} className="text-rose-400" />
                      <span>Cash on Delivery</span>
                    </span>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={shippingDetails.paymentMethod === 'cod'}
                      onChange={() => setShippingDetails({ ...shippingDetails, paymentMethod: 'cod' })}
                      className="accent-rose-500"
                    />
                  </div>
                  <span className="text-[10px] text-neutral-400 leading-snug">
                    Pay in cash upon doorstep delivery with location pin or manual address.
                  </span>
                </label>

                <label className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                  shippingDetails.paymentMethod === 'gcash' 
                    ? 'bg-gradient-to-b from-sky-950/30 to-[#12121a] border-sky-500 text-white shadow-lg' 
                    : 'bg-white/[0.02] border-white/10 text-neutral-400 hover:border-white/20'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-xs uppercase text-white flex items-center space-x-1.5">
                      <Zap size={14} className="text-sky-400" />
                      <span>GCash Redirect</span>
                    </span>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="gcash"
                      checked={shippingDetails.paymentMethod === 'gcash'}
                      onChange={() => setShippingDetails({ ...shippingDetails, paymentMethod: 'gcash' })}
                      className="accent-sky-500"
                    />
                  </div>
                  <span className="text-[10px] text-neutral-400 leading-snug">
                    Seamless redirect to GCash payment authorization gateway.
                  </span>
                </label>

                <label className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                  shippingDetails.paymentMethod === 'bank' 
                    ? 'bg-gradient-to-b from-emerald-950/30 to-[#12121a] border-emerald-500 text-white shadow-lg' 
                    : 'bg-white/[0.02] border-white/10 text-neutral-400 hover:border-white/20'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-xs uppercase text-white flex items-center space-x-1.5">
                      <CreditCard size={14} className="text-emerald-400" />
                      <span>Bank Transfer</span>
                    </span>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bank"
                      checked={shippingDetails.paymentMethod === 'bank'}
                      onChange={() => setShippingDetails({ ...shippingDetails, paymentMethod: 'bank' })}
                      className="accent-emerald-500"
                    />
                  </div>
                  <span className="text-[10px] text-neutral-400 leading-snug">
                    Type your bank account & deposit reference number directly.
                  </span>
                </label>
              </div>

              {/* DETAILED PAYMENT INSTRUCTION BOX ACCORDING TO SELECTED METHOD */}
              {shippingDetails.paymentMethod === 'cod' && (
                <div className="p-4 sm:p-5 rounded-2xl bg-[#141216] border border-rose-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs uppercase font-mono">
                      <Truck size={14} />
                      <span>Cash on Delivery (COD) & Courier Dispatch:</span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400">
                      Nationwide Delivery
                    </span>
                  </div>

                  <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400">Target Delivery Address:</span>
                      <button
                        type="button"
                        onClick={handleDetectLocation}
                        className="text-[10px] font-mono text-rose-400 hover:underline flex items-center space-x-1"
                      >
                        <Navigation size={10} />
                        <span>Re-detect Location</span>
                      </button>
                    </div>
                    <p className="text-white font-medium">
                      {shippingDetails.address ? `${shippingDetails.address}, ${shippingDetails.city}` : 'No address typed yet. Please enter or use location above.'}
                    </p>
                  </div>

                  <ul className="text-[11px] text-neutral-300 space-y-1 list-disc list-inside">
                    <li>Rider will collect <strong className="text-rose-400 font-mono">₱{grandTotal.toLocaleString()}</strong> upon item arrival.</li>
                    <li>LBC / J&T Express courier will contact you at <strong>{shippingDetails.phone || 'your phone number'}</strong> prior to delivery.</li>
                  </ul>
                </div>
              )}

              {shippingDetails.paymentMethod === 'gcash' && (
                <div className="p-4 sm:p-5 rounded-2xl bg-[#0b1320] border border-sky-500/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-sky-400 font-bold text-xs uppercase font-mono">
                      <Zap size={14} />
                      <span>GCash Secure Gateway Redirect:</span>
                    </div>
                    <span className="text-[10px] font-mono text-sky-400 bg-sky-500/10 px-2.5 py-0.5 rounded-full border border-sky-500/30">
                      E-Wallet Gateway
                    </span>
                  </div>

                  <div className="p-3.5 bg-black/50 rounded-xl border border-sky-500/20 space-y-3">
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Click the button below to launch the GCash payment authorization screen or enter your mobile number for direct checkout redirect:
                    </p>

                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <input
                        type="text"
                        placeholder="GCash Registered Number (0917...)"
                        value={gcashPhone}
                        onChange={(e) => setGcashPhone(e.target.value)}
                        className="w-full sm:flex-1 px-4 py-2.5 bg-[#08080b] border border-sky-500/30 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-sky-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowGCashModal(true)}
                        className="w-full sm:w-auto px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center space-x-1.5 shrink-0 shadow-lg shadow-sky-950"
                      >
                        <ExternalLink size={13} />
                        <span>Launch GCash Pay</span>
                      </button>
                    </div>

                    {gcashReferenceInput && (
                      <div className="p-2.5 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs flex items-center space-x-2 font-mono">
                        <CheckCircle2 size={14} className="text-sky-400" />
                        <span>Payment Authorized: <strong>{gcashReferenceInput}</strong></span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {shippingDetails.paymentMethod === 'bank' && (
                <div className="p-4 sm:p-5 rounded-2xl bg-[#091510] border border-emerald-500/30 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs uppercase font-mono">
                      <CreditCard size={14} />
                      <span>Bank Transfer - Customer Account Input:</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400">Direct Deposit Form</span>
                  </div>

                  <p className="text-xs text-neutral-300">
                    Please provide your bank transfer details so our finance team can verify and clear your transaction:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                        Select Receiving Bank *
                      </label>
                      <select
                        value={bankDetails.bankName}
                        onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                        className="w-full px-4 py-2.5 bg-[#08080b] border border-emerald-500/30 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                      >
                        <option value="BDO Unibank (Acct: 0041-8802-9912)">BDO Unibank (Acct: 0041-8802-9912)</option>
                        <option value="BPI (Acct: 2849-0145-88)">BPI (Acct: 2849-0145-88)</option>
                        <option value="UnionBank of the Philippines">UnionBank of the Philippines</option>
                        <option value="Metrobank">Metrobank</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                        Your Bank / Remitter Account Name *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Juan C. Dela Cruz"
                        value={bankDetails.accountHolderName}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                        className="w-full px-4 py-2.5 bg-[#08080b] border border-emerald-500/30 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                        Your Account / Card Number (Last 4 digits or Full)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. **** 4819"
                        value={bankDetails.accountNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                        className="w-full px-4 py-2.5 bg-[#08080b] border border-emerald-500/30 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block mb-1">
                        Bank Deposit / Transfer Reference No. *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. FT-202611-987654"
                        value={bankDetails.transactionRef}
                        onChange={(e) => setBankDetails({ ...bankDetails, transactionRef: e.target.value })}
                        className="w-full px-4 py-2.5 bg-[#08080b] border border-emerald-500/30 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-heading font-black text-sm uppercase tracking-wider transition shadow-2xl shadow-rose-950 flex items-center justify-center space-x-2"
            >
              <ShieldCheck size={18} />
              <span>Confirm & Place Order (₱{grandTotal.toLocaleString()})</span>
            </button>
          </form>
        </div>

        {/* Right Column: Order Summary Items */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0f0f15] border border-white/10 shadow-xl space-y-6 sticky top-24">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-2">
                <ShoppingBag size={18} className="text-rose-500" />
                <h3 className="font-heading font-bold text-white text-base uppercase">
                  Order Items ({itemsToCheckout.reduce((acc, item) => acc + item.quantity, 0)})
                </h3>
              </div>
              {isDirectBuy && (
                <span className="px-2 py-0.5 rounded-full bg-rose-600/20 text-rose-400 text-[10px] font-mono uppercase font-bold">
                  Direct Buy
                </span>
              )}
            </div>

            {/* List of checkout items */}
            <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
              {itemsToCheckout.map((item) => (
                <div 
                  key={item.id}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.06]"
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 object-contain rounded-xl bg-neutral-900 border border-white/10 p-1 flex-shrink-0"
                    />
                    <div>
                      <div className="font-heading font-bold text-white text-xs uppercase leading-snug line-clamp-1">
                        {item.name}
                      </div>
                      <div className="text-[10px] font-mono text-neutral-400">
                        Qty: {item.quantity} × ₱{item.price.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-bold text-white text-xs">
                      ₱{(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Calculations Breakdown */}
            <div className="space-y-2.5 pt-4 border-t border-white/10 text-xs text-neutral-400">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-mono text-white">₱{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-1.5">
                  <Truck size={13} className="text-neutral-400" />
                  <span>Nationwide Express Courier</span>
                </div>
                {shippingFee === 0 ? (
                  <span className="text-emerald-400 font-mono font-bold uppercase text-[10px]">
                    FREE (Promo &gt; ₱3k)
                  </span>
                ) : (
                  <span className="font-mono text-white">₱{shippingFee}</span>
                )}
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-between items-center">
                <span className="font-heading font-bold text-white text-sm uppercase">Total Amount</span>
                <span className="font-mono font-black text-rose-400 text-xl">
                  ₱{grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 border-t border-white/10 space-y-2 text-[11px] text-neutral-400">
              <div className="flex items-center space-x-2">
                <ShieldCheck size={14} className="text-rose-500 flex-shrink-0" />
                <span>100% Genuine R1 Performance Certified</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock size={14} className="text-rose-500 flex-shrink-0" />
                <span>Priority Logistics Dispatch within 24 Hours</span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* GCash Redirect & Gateway Modal */}
      {showGCashModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#0e1626] border border-sky-500/40 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl relative text-neutral-100">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center mx-auto">
                <Zap size={32} />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-sky-400 font-bold block">
                GCash Online Checkout Gateway
              </span>
              <h3 className="font-heading font-black text-xl text-white uppercase">
                Authorize Payment
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                You are authorizing a secure payment of <strong className="text-white font-mono text-sm">₱{grandTotal.toLocaleString()}</strong> to <strong>R1 MOTO PERFORMANCE CORP</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">
                Confirm GCash Mobile Number:
              </label>
              <input
                type="text"
                value={gcashPhone}
                onChange={(e) => setGcashPhone(e.target.value)}
                placeholder="0917 123 4567"
                className="w-full px-4 py-3 bg-[#070b12] border border-sky-500/30 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-sky-400"
              />
              <span className="text-[10px] text-neutral-500 block">
                A one-time simulation PIN will be processed to connect your e-wallet.
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={gcashRedirecting}
                onClick={handleGCashRedirect}
                className="w-full py-3.5 bg-gradient-to-r from-sky-600 to-sky-500 hover:from-sky-500 hover:to-sky-400 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-xl shadow-sky-950 flex items-center justify-center space-x-2"
              >
                {gcashRedirecting ? (
                  <>
                    <Zap size={14} className="animate-spin" />
                    <span>Redirecting & Verifying...</span>
                  </>
                ) : (
                  <>
                    <ExternalLink size={14} />
                    <span>Authorize & Link GCash Payment</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowGCashModal(false)}
                className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white font-bold text-xs uppercase tracking-wider rounded-xl transition"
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
