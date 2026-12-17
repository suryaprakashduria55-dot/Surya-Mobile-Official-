import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Smartphone,
  Heart,
  Share2,
  ShoppingCart,
  Search,
  Lock,
  Unlock,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  Copy,
  MessageCircle,
  MapPin,
  ShieldCheck,
  Package,
  CreditCard,
  Banknote,
  Upload,
  X,
  ArrowLeft,
  Home,
  ClipboardList,
  Sparkles,
  PhoneCall,
} from 'lucide-react';

const DEFAULT_UPI_ID = '8144534705-9@ybl';
const DEFAULT_WHATSAPP = '8144534705';
const DEFAULT_ADMIN_PIN = '8144';
const DEFAULT_ADDRESS = 'Gunpur, Thuamul Rampur, Kalahandi, Odisha - 766037';
const STORE_NAME = 'Surya Mobile';

const CATEGORIES = [
  'All',
  'Second-Hand Phones',
  'Chargers & Cables',
  'Audio & Neckbands',
  'Smartwatches',
  'Covers & Tempered',
];

const INITIAL_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Redmi Note 12 5G (Refurbished)',
    category: 'Second-Hand Phones',
    price: 8999,
    mrp: 15999,
    condition: 'Superb • 8GB/128GB • Batt 90%',
    inStock: true,
    image: '',
    description: 'Tested display, speaker, charging port & network. Bill & 7-day shop replacement.',
  },
  {
    id: 'prod-2',
    name: 'Vivo T2x 5G (Pre-Owned)',
    category: 'Second-Hand Phones',
    price: 7499,
    mrp: 12999,
    condition: 'Good • 6GB/128GB • Batt 88%',
    inStock: true,
    image: '',
    description: 'Smooth daily driver with clean body and verified IMEI. Cash on Delivery & UPI ready.',
  },
  {
    id: 'prod-3',
    name: '65W Super Fast Charger + Type-C Cable',
    category: 'Chargers & Cables',
    price: 499,
    mrp: 999,
    condition: 'Brand New • Fast Charge',
    inStock: true,
    image: '',
    description: 'High-speed adapter with durable braided Type-C cable for Android & 5G phones.',
  },
  {
    id: 'prod-4',
    name: 'Wireless Neckband Earphones (Bass Edition)',
    category: 'Audio & Neckbands',
    price: 599,
    mrp: 1299,
    condition: 'Brand New • Long Battery',
    inStock: true,
    image: '',
    description: 'Clear call mic, magnetic earbuds, and punchy bass for music and travel.',
  },
  {
    id: 'prod-5',
    name: 'Ultra 3 Smart Watch + Strap',
    category: 'Smartwatches',
    price: 899,
    mrp: 1999,
    condition: 'Brand New • HD Display',
    inStock: true,
    image: '',
    description: 'Bluetooth calling support, fitness modes, notifications, and interchangeable strap.',
  },
  {
    id: 'prod-6',
    name: 'Shockproof Back Cover + 9D Tempered Glass',
    category: 'Covers & Tempered',
    price: 199,
    mrp: 499,
    condition: 'Brand New • Edge Protection',
    inStock: true,
    image: '',
    description: 'Raised camera bump protection with smooth touch 9D tempered glass.',
  },
];

const STORAGE_KEYS = {
  customer: 'surya_mobile_customer_v1',
  products: 'surya_mobile_products_v1',
  orders: 'surya_mobile_orders_v1',
  likes: 'surya_mobile_likes_v1',
  cart: 'surya_mobile_cart_v1',
  settings: 'surya_mobile_settings_v1',
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

function compressImageFile(file, maxWidth = 720, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function SuryaMobileApp() {
  const [settings, setSettings] = useState(() =>
    loadJson(STORAGE_KEYS.settings, {
      upiId: DEFAULT_UPI_ID,
      whatsapp: DEFAULT_WHATSAPP,
      adminPin: DEFAULT_ADMIN_PIN,
      address: DEFAULT_ADDRESS,
    })
  );
  const [customer, setCustomer] = useState(() => loadJson(STORAGE_KEYS.customer, null));
  const [products, setProducts] = useState(() => loadJson(STORAGE_KEYS.products, INITIAL_PRODUCTS));
  const [orders, setOrders] = useState(() => loadJson(STORAGE_KEYS.orders, []));
  const [likedIds, setLikedIds] = useState(() => loadJson(STORAGE_KEYS.likes, []));
  const [cart, setCart] = useState(() => loadJson(STORAGE_KEYS.cart, []));

  // Navigation & UI state
  const [activeTab, setActiveTab] = useState('home'); // home | liked | cart | orders
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');

  // Login form state
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [loginError, setLoginError] = useState('');

  // Checkout modal state
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [deliveryName, setDeliveryName] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPincode, setDeliveryPincode] = useState('766037');
  const [paymentMethod, setPaymentMethod] = useState('COD'); // COD | UPI
  const [utrNumber, setUtrNumber] = useState('');
  const [lastOrder, setLastOrder] = useState(null);

  // Admin modal state
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [adminTab, setAdminTab] = useState('products'); // products | orders | privacy

  // Add/Edit Product form state
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState('Second-Hand Phones');
  const [pPrice, setPPrice] = useState('');
  const [pMrp, setPMrp] = useState('');
  const [pCondition, setPCondition] = useState('');
  const [pImage, setPImage] = useState('');
  const [pInStock, setPInStock] = useState(true);
  const [pDescription, setPDescription] = useState('');
  const fileInputRef = useRef(null);

  // Settings form in Admin Privacy/Settings tab
  const [pinDraft, setPinDraft] = useState(settings.adminPin);
  const [upiDraft, setUpiDraft] = useState(settings.upiId);
  const [waDraft, setWaDraft] = useState(settings.whatsapp);
  const [addrDraft, setAddrDraft] = useState(settings.address);

  useEffect(() => saveJson(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => saveJson(STORAGE_KEYS.customer, customer), [customer]);
  useEffect(() => saveJson(STORAGE_KEYS.products, products), [products]);
  useEffect(() => saveJson(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => saveJson(STORAGE_KEYS.likes, likedIds), [likedIds]);
  useEffect(() => saveJson(STORAGE_KEYS.cart, cart), [cart]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 2600);
  };

  // Login handlers
  const handleSendOtp = (e) => {
    e.preventDefault();
    const cleaned = phoneInput.replace(/\D/g, '').slice(-10);
    if (cleaned.length !== 10) {
      setLoginError('Please enter a valid 10-digit mobile number.');
      return;
    }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(code);
    setOtpInput(code);
    setOtpSent(true);
    setLoginError('');
  };

  const handleVerifyLogin = (e) => {
    e.preventDefault();
    const cleaned = phoneInput.replace(/\D/g, '').slice(-10);
    if (cleaned.length !== 10) {
      setLoginError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (otpSent && otpInput.trim() !== generatedOtp && otpInput.trim() !== '1234') {
      setLoginError(`Enter the demo OTP (${generatedOtp}) or 1234 to continue.`);
      return;
    }
    const profile = {
      name: nameInput.trim() || `Customer ${cleaned.slice(-4)}`,
      phone: cleaned,
      loggedInAt: new Date().toISOString(),
    };
    setCustomer(profile);
    setDeliveryName(profile.name);
    setDeliveryPhone(profile.phone);
    setLoginError('');
    showToast(`Welcome to ${STORE_NAME}, ${profile.name}!`);
  };

  const handleCustomerLogout = () => {
    setCustomer(null);
    setOtpSent(false);
    setOtpInput('');
    setActiveTab('home');
    setCheckoutOpen(false);
    showToast('Logged out from customer account.');
  };

  // Product actions
  const toggleLike = (id) => {
    setLikedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showToast(exists ? 'Removed from Liked items' : 'Added to Liked items');
      return next;
    });
  };

  const shareProductOnWhatsApp = (product) => {
    const text = [
      `*${product.name}* - ${formatINR(product.price)} (MRP ${formatINR(product.mrp)})`,
      product.condition ? `Details: ${product.condition}` : '',
      `Shop: *${STORE_NAME}* (${settings.address})`,
      `Order on WhatsApp: ${settings.whatsapp} | UPI: ${settings.upiId}`,
    ]
      .filter(Boolean)
      .join('
');
    const url = `https://wa.me/91${settings.whatsapp}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const addToCart = (product, openCheckoutAfter = false) => {
    if (!product.inStock) {
      showToast('This item is currently Out of Stock.');
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.product.id === product.id);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { product, qty: 1 }];
    });
    if (openCheckoutAfter) {
      setDeliveryName((prev) => prev || customer?.name || '');
      setDeliveryPhone((prev) => prev || customer?.phone || '');
      setLastOrder(null);
      setCheckoutOpen(true);
    } else {
      showToast(`${product.name} added to cart`);
    }
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.product.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.product.price || 0) * item.qty, 0),
    [cart]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);

  const upiIntentUrl = useMemo(() => {
    const amt = Math.max(1, Math.round(cartSubtotal));
    return `upi://pay?pa=${encodeURIComponent(settings.upiId)}&pn=${encodeURIComponent(
      STORE_NAME
    )}&am=${amt}&cu=INR`;
  }, [cartSubtotal, settings.upiId]);

  const upiQrUrl = useMemo(() => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
      upiIntentUrl
    )}`;
  }, [upiIntentUrl]);

  const copyText = (text, label) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(`${label} copied!`);
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Your cart is empty.');
      return;
    }
    if (!deliveryName.trim() || deliveryPhone.replace(/\D/g, '').length < 10 || !deliveryAddress.trim()) {
      showToast('Please enter your name, 10-digit mobile number, and address.');
      return;
    }

    const order = {
      id: `SM-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toLocaleString('en-IN'),
      customerName: deliveryName.trim(),
      customerPhone: deliveryPhone.replace(/\D/g, '').slice(-10),
      address: `${deliveryAddress.trim()} - ${deliveryPincode.trim()}`,
      items: cart.map((c) => ({
        id: c.product.id,
        name: c.product.name,
        price: c.product.price,
        qty: c.qty,
      })),
      total: cartSubtotal,
      paymentMethod,
      utr: paymentMethod === 'UPI' ? utrNumber.trim() || 'Pending UTR' : 'COD',
      status: 'Pending',
    };

    setOrders((prev) => [order, ...prev]);
    setLastOrder(order);
    setCart([]);
    setUtrNumber('');
    showToast(`Order ${order.id} placed!`);
  };

  const buildOrderWhatsAppLink = (order) => {
    const lines = [
      `*New Order - ${STORE_NAME}*`,
      `Order ID: *${order.id}*`,
      `Customer: ${order.customerName} (${order.customerPhone})`,
      `Address: ${order.address}`,
      `Items:`,
      ...order.items.map((i) => `- ${i.name} x${i.qty} = ${formatINR(i.price * i.qty)}`),
      `Total Amount: *${formatINR(order.total)}*`,
      `Payment Mode: *${order.paymentMethod}*${order.utr && order.paymentMethod === 'UPI' ? ` (UTR: ${order.utr})` : ''}`,
    ];
    return `https://wa.me/91${settings.whatsapp}?text=${encodeURIComponent(lines.join('
'))}`;
  };

  // Admin handlers
  const openAdminModal = () => {
    setPinInput('');
    setPinError('');
    setAdminOpen(true);
  };

  const handleAdminUnlock = (e) => {
    e.preventDefault();
    if (pinInput.trim() === settings.adminPin) {
      setAdminUnlocked(true);
      setPinError('');
      setPinDraft(settings.adminPin);
      setUpiDraft(settings.upiId);
      setWaDraft(settings.whatsapp);
      setAddrDraft(settings.address);
    } else {
      setPinError('Incorrect Owner PIN. Try 8144 or your saved PIN.');
    }
  };

  const resetProductForm = () => {
    setEditingProduct(null);
    setPName('');
    setPCategory('Second-Hand Phones');
    setPPrice('');
    setPMrp('');
    setPCondition('');
    setPImage('');
    setPInStock(true);
    setPDescription('');
    setShowProductForm(false);
  };

  const startEditProduct = (prod) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPCategory(prod.category);
    setPPrice(String(prod.price));
    setPMrp(String(prod.mrp || prod.price));
    setPCondition(prod.condition || '');
    setPImage(prod.image || '');
    setPInStock(Boolean(prod.inStock));
    setPDescription(prod.description || '');
    setShowProductForm(true);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setPImage(compressed);
      showToast('Photo ready for product!');
    } catch {
      showToast('Could not read image. Try another photo or paste URL.');
    }
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!pName.trim() || !pPrice) {
      showToast('Please enter product name and price.');
      return;
    }
    const priceNum = Math.max(1, Number(pPrice));
    const mrpNum = Math.max(priceNum, Number(pMrp || priceNum));

    if (editingProduct) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === editingProduct.id
            ? {
                ...item,
                name: pName.trim(),
                category: pCategory,
                price: priceNum,
                mrp: mrpNum,
                condition: pCondition.trim(),
                image: pImage.trim(),
                inStock: pInStock,
                description: pDescription.trim(),
              }
            : item
        )
      );
      showToast('Product updated!');
    } else {
      const newProd = {
        id: `prod-${Date.now()}`,
        name: pName.trim(),
        category: pCategory,
        price: priceNum,
        mrp: mrpNum,
        condition: pCondition.trim(),
        image: pImage.trim(),
        inStock: pInStock,
        description: pDescription.trim() || 'Available at Surya Mobile.',
      };
      setProducts((prev) => [newProd, ...prev]);
      showToast('New product added to store!');
    }
    resetProductForm();
  };

  const toggleProductStock = (id) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p))
    );
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Product removed.');
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    showToast(`Order ${orderId} marked as ${nextStatus}`);
  };

  const saveOwnerSettings = (e) => {
    e.preventDefault();
    const cleanPin = pinDraft.trim().length >= 4 ? pinDraft.trim() : DEFAULT_ADMIN_PIN;
    const cleanWa = waDraft.replace(/\D/g, '').slice(-10) || DEFAULT_WHATSAPP;
    const cleanUpi = upiDraft.trim() || DEFAULT_UPI_ID;
    const cleanAddr = addrDraft.trim() || DEFAULT_ADDRESS;
    setSettings({
      adminPin: cleanPin,
      whatsapp: cleanWa,
      upiId: cleanUpi,
      address: cleanAddr,
    });
    showToast('Owner settings & privacy preferences saved!');
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.condition || '').toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  const likedProducts = useMemo(
    () => products.filter((p) => likedIds.includes(p.id)),
    [products, likedIds]
  );

  const visibleProducts = activeTab === 'liked' ? likedProducts : filteredProducts;

  // Render Admin Modal (accessible from both Login screen and Storefront)
  const renderAdminModal = () => {
    if (!adminOpen) return null;
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
        <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-900 via-blue-800 to-emerald-700 text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {adminUnlocked ? <Unlock className="w-5 h-5 text-emerald-300" /> : <Lock className="w-5 h-5 text-amber-300" />}
              <div>
                <h2 className="font-bold text-base sm:text-lg leading-tight">Owner Admin Panel • {STORE_NAME}</h2>
                <p className="text-xs text-blue-100">Strictly protected — customers cannot open admin controls</p>
              </div>
            </div>
            <button
              onClick={() => setAdminOpen(false)}
              className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition"
              aria-label="Close Admin Panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!adminUnlocked ? (
            <form onSubmit={handleAdminUnlock} className="p-6 space-y-4">
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3.5 text-xs text-indigo-900">
                Enter your <strong>Owner PIN</strong> to add or edit second-hand phones and accessories, manage orders, and view the Admin Privacy Policy.
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Owner PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter PIN (default: 8144)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-base tracking-widest"
                  autoFocus
                />
                {pinError && <p className="text-xs text-rose-600 font-medium mt-1.5">{pinError}</p>}
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdminOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold bg-indigo-700 hover:bg-indigo-800 text-white shadow-sm"
                >
                  Unlock Admin Panel
                </button>
              </div>
            </form>
          ) : (
            <div className="flex-1 overflow-y-auto">
              {/* Admin Sub-tabs */}
              <div className="flex border-b border-slate-200 bg-slate-50 px-3 pt-2 gap-1 sticky top-0 z-10">
                <button
                  onClick={() => setAdminTab('products')}
                  className={`px-4 py-2.5 text-sm font-bold rounded-t-xl border-b-2 transition ${
                    adminTab === 'products'
                      ? 'border-indigo-700 text-indigo-800 bg-white'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Products ({products.length})
                </button>
                <button
                  onClick={() => setAdminTab('orders')}
                  className={`px-4 py-2.5 text-sm font-bold rounded-t-xl border-b-2 transition ${
                    adminTab === 'orders'
                      ? 'border-indigo-700 text-indigo-800 bg-white'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Orders ({orders.length})
                </button>
                <button
                  onClick={() => setAdminTab('privacy')}
                  className={`px-4 py-2.5 text-sm font-bold rounded-t-xl border-b-2 transition ${
                    adminTab === 'privacy'
                      ? 'border-indigo-700 text-indigo-800 bg-white'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Privacy & Settings
                </button>
              </div>

              {/* PRODUCTS TAB */}
              {adminTab === 'products' && (
                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900">Store Catalog Management</h3>
                      <p className="text-xs text-slate-500">Add second-hand phones or accessories with gallery photos.</p>
                    </div>
                    <button
                      onClick={() => {
                        if (showProductForm) resetProductForm();
                        else {
                          resetProductForm();
                          setShowProductForm(true);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-xs"
                    >
                      <Plus className="w-4 h-4" />
                      {showProductForm ? 'Close Form' : 'Add Product'}
                    </button>
                  </div>

                  {showProductForm && (
                    <form
                      onSubmit={handleSaveProduct}
                      className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3"
                    >
                      <h4 className="font-bold text-sm text-indigo-950">
                        {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Product'}
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
                          <input
                            type="text"
                            required
                            value={pName}
                            onChange={(e) => setPName(e.target.value)}
                            placeholder="e.g. Poco X5 Pro or 33W Charger"
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                          <select
                            value={pCategory}
                            onChange={(e) => setPCategory(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                          >
                            {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Selling Price (₹) *</label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={pPrice}
                            onChange={(e) => setPPrice(e.target.value)}
                            placeholder="e.g. 6999"
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">MRP / Original (₹)</label>
                          <input
                            type="number"
                            min="0"
                            value={pMrp}
                            onChange={(e) => setPMrp(e.target.value)}
                            placeholder="e.g. 11999"
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Condition / Specs</label>
                          <input
                            type="text"
                            value={pCondition}
                            onChange={(e) => setPCondition(e.target.value)}
                            placeholder="e.g. 8/128GB • Batt 91%"
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                          />
                        </div>
                      </div>

                      {/* Phone gallery upload + image URL */}
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-slate-700">Product Photo</label>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-xs font-bold"
                          >
                            <Upload className="w-4 h-4" />
                            Upload from Phone Gallery
                          </button>
                          {pImage && (
                            <button
                              type="button"
                              onClick={() => setPImage('')}
                              className="text-xs text-rose-600 font-semibold hover:underline"
                            >
                              Clear Photo
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={pImage}
                          onChange={(e) => setPImage(e.target.value)}
                          placeholder="Or paste direct image URL (optional)"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                        />
                        {pImage && (
                          <div className="pt-1">
                            <img
                              src={pImage}
                              alt="Preview"
                              className="w-20 h-20 object-cover rounded-xl border border-slate-200"
                            />
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description</label>
                        <input
                          type="text"
                          value={pDescription}
                          onChange={(e) => setPDescription(e.target.value)}
                          placeholder="Warranty, battery backup, included cable/box..."
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pInStock}
                            onChange={(e) => setPInStock(e.target.checked)}
                            className="rounded text-emerald-600 focus:ring-emerald-500"
                          />
                          In Stock (Available for Customers)
                        </label>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-bold"
                        >
                          {editingProduct ? 'Save Changes' : 'Save Product'}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2.5">
                    {products.map((prod) => (
                      <div
                        key={prod.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-white"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {prod.image ? (
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-100"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                              <Smartphone className="w-5 h-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-slate-900 truncate">{prod.name}</p>
                            <p className="text-xs text-slate-500">
                              {prod.category} • <strong className="text-slate-800">{formatINR(prod.price)}</strong>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => toggleProductStock(prod.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                              prod.inStock
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {prod.inStock ? 'In Stock' : 'Out'}
                          </button>
                          <button
                            onClick={() => startEditProduct(prod)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteProduct(prod.id)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ORDERS TAB */}
              {adminTab === 'orders' && (
                <div className="p-4 sm:p-5 space-y-3">
                  <h3 className="font-bold text-slate-900">Customer Orders ({orders.length})</h3>
                  {orders.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-sm bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                      No orders received yet. Customer COD & UPI orders will appear here.
                    </div>
                  ) : (
                    orders.map((ord) => (
                      <div key={ord.id} className="border border-slate-200 rounded-2xl p-4 bg-white space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-sm text-indigo-900">#{ord.id}</span>
                            <span className="text-xs text-slate-400 ml-2">{ord.createdAt}</span>
                          </div>
                          <select
                            value={ord.status}
                            onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                            className="text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-300 bg-slate-50"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                        <p className="text-xs text-slate-700">
                          <strong>{ord.customerName}</strong> • {ord.customerPhone} • {ord.address}
                        </p>
                        <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 space-y-1">
                          {ord.items.map((item, i) => (
                            <div key={i} className="flex justify-between">
                              <span>
                                {item.name} × {item.qty}
                              </span>
                              <span className="font-semibold">{formatINR(item.price * item.qty)}</span>
                            </div>
                          ))}
                          <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold text-slate-900">
                            <span>
                              Total ({ord.paymentMethod}
                              {ord.paymentMethod === 'UPI' && ord.utr ? ` • UTR: ${ord.utr}` : ''})
                            </span>
                            <span>{formatINR(ord.total)}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ADMIN PRIVACY POLICY & SETTINGS TAB */}
              {adminTab === 'privacy' && (
                <div className="p-4 sm:p-5 space-y-5">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                      <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                      <span>Admin Privacy Policy — {STORE_NAME} Owner Protection</span>
                    </div>
                    <ul className="text-xs text-emerald-950 space-y-1.5 list-disc pl-4 leading-relaxed">
                      <li>
                        <strong>Owner-Only Access:</strong> Administrative controls (adding/editing/deleting products, changing stock, updating order statuses, viewing order logs, and changing PIN/UPI/WhatsApp settings) are locked behind the Owner PIN and are never shown in customer navigation.
                      </li>
                      <li>
                        <strong>Customer & Payment Data Care:</strong> Customer mobile numbers, delivery addresses, and UPI UTR references are used solely to fulfill and verify orders for <strong>{STORE_NAME}</strong>.
                      </li>
                      <li>
                        <strong>Payment Verification:</strong> For Online UPI payments sent to <strong>{settings.upiId}</strong>, verify incoming credit in your UPI/bank app before dispatching goods.
                      </li>
                      <li>
                        <strong>PIN Security:</strong> Change your default PIN (<code>8144</code>) to a private PIN only you know, and lock the Admin Panel when finished.
                      </li>
                    </ul>
                  </div>

                  <form onSubmit={saveOwnerSettings} className="space-y-3 border border-slate-200 rounded-2xl p-4 bg-white">
                    <h4 className="font-bold text-sm text-slate-900">Owner Store & Payment Settings</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Admin PIN</label>
                        <input
                          type="text"
                          value={pinDraft}
                          onChange={(e) => setPinDraft(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">UPI ID</label>
                        <input
                          type="text"
                          value={upiDraft}
                          onChange={(e) => setUpiDraft(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number</label>
                        <input
                          type="text"
                          value={waDraft}
                          onChange={(e) => setWaDraft(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Shop Address</label>
                        <input
                          type="text"
                          value={addrDraft}
                          onChange={(e) => setAddrDraft(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAdminUnlocked(false);
                          setPinInput('');
                        }}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800"
                      >
                        Lock Admin Now
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-700 hover:bg-indigo-800 text-white"
                      >
                        Save Settings
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // CUSTOMER MOBILE LOGIN SCREEN (First screen when not logged in)
  if (!customer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-blue-900 to-emerald-900 flex flex-col justify-between p-4 sm:p-6 text-white">
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg border border-white/15">
            {toast}
          </div>
        )}

        <div className="max-w-md w-full mx-auto my-auto bg-white text-slate-900 rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-800 via-blue-700 to-emerald-600 p-6 text-white">
            <div className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Second-Hand Phones & Accessories</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">{STORE_NAME}</h1>
            <p className="text-xs text-blue-100 mt-1 flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-300" />
              <span>{settings.address}</span>
            </p>
          </div>

          <form onSubmit={otpSent ? handleVerifyLogin : handleSendOtp} className="p-6 space-y-4">
            <div className="text-center">
              <h2 className="text-lg font-bold text-slate-900">Customer Mobile Login</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Sign in with your mobile number to like items, share, and order with COD or UPI.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Name (Optional)</label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
              <div className="flex rounded-xl border border-slate-300 overflow-hidden focus-within:ring-2 focus-within:ring-indigo-600">
                <span className="bg-slate-100 px-3.5 py-2.5 text-sm font-bold text-slate-700 border-r border-slate-300">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 text-sm focus:outline-none"
                />
              </div>
            </div>

            {otpSent && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-900">Demo OTP Sent</span>
                  <span className="font-mono font-bold bg-emerald-200 text-emerald-950 px-2 py-0.5 rounded">
                    OTP: {generatedOtp}
                  </span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter OTP"
                  className="w-full px-3 py-2 rounded-lg border border-emerald-300 bg-white text-sm font-semibold tracking-wider"
                />
              </div>
            )}

            {loginError && <p className="text-xs text-rose-600 font-semibold">{loginError}</p>}

            {!otpSent ? (
              <div className="space-y-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm shadow-md transition"
                >
                  Send OTP & Continue
                </button>
                <button
                  type="button"
                  onClick={handleVerifyLogin}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition"
                >
                  Quick Mobile Login
                </button>
              </div>
            ) : (
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition"
              >
                Verify & Enter Store
              </button>
            )}

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>UPI: {settings.upiId}</span>
              <a
                href={`https://wa.me/91${settings.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {settings.whatsapp}
              </a>
            </div>
          </form>
        </div>

        {/* Separated Owner/Admin Lock Trigger */}
        <div className="max-w-md w-full mx-auto mt-4 flex justify-center">
          <button
            type="button"
            onClick={openAdminModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-blue-100 backdrop-blur-xs transition"
          >
            <Lock className="w-3.5 h-3.5 text-amber-300" />
            <span>Owner / Admin Login</span>
          </button>
        </div>

        {renderAdminModal()}
      </div>
    );
  }

  // MAIN STOREFRONT (After Customer Mobile Login)
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg">
          {toast}
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-indigo-900 via-blue-800 to-emerald-700 text-white shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <h1 className="font-extrabold text-base sm:text-lg leading-none truncate">{STORE_NAME}</h1>
              <p className="text-[11px] text-blue-100 truncate mt-0.5">
                Hi, {customer.name} (+91 {customer.phone})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={`https://wa.me/91${settings.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              WhatsApp
            </a>
            <button
              type="button"
              onClick={openAdminModal}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition"
              title="Owner Admin Panel"
            >
              <Lock className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden xs:inline">Admin</span>
            </button>
            <button
              type="button"
              onClick={handleCustomerLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-rose-600/80 text-xs font-semibold transition"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Search & Category Bar on Home / Liked */}
        {(activeTab === 'home' || activeTab === 'liked') && (
          <div className="bg-white text-slate-900 border-b border-slate-200">
            <div className="max-w-5xl mx-auto px-4 py-2.5 space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search second-hand phones, chargers, neckbands, covers..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-100 focus:bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                      selectedCategory === cat
                        ? 'bg-indigo-700 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 pt-4 space-y-4">
        {/* HOME & LIKED VIEWS */}
        {(activeTab === 'home' || activeTab === 'liked') && (
          <>
            {activeTab === 'home' && (
              <div className="bg-gradient-to-r from-indigo-900 to-emerald-800 text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                <div className="space-y-1">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-emerald-400/20 text-emerald-200 px-2.5 py-0.5 rounded-full">
                    COD & Online UPI Available
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold">
                    Trusted Second-Hand Mobiles & Accessories
                  </h2>
                  <p className="text-xs text-blue-100">
                    {settings.address} • Pay via Cash on Delivery or UPI (<code>{settings.upiId}</code>)
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setActiveTab('cart')}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-xs"
                  >
                    Cart ({cartCount})
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-slate-900">
                {activeTab === 'liked' ? `Liked Items (${likedProducts.length})` : `${selectedCategory} (${visibleProducts.length})`}
              </h2>
            </div>

            {visibleProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
                <p className="font-bold text-slate-700">
                  {activeTab === 'liked' ? 'No liked items yet' : 'No matching products found'}
                </p>
                <p className="text-xs text-slate-500">
                  {activeTab === 'liked'
                    ? 'Tap the heart icon on any phone or accessory to save it here.'
                    : 'Try clearing search or switching categories.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleProducts.map((prod) => {
                  const isLiked = likedIds.includes(prod.id);
                  const discountPct =
                    prod.mrp > prod.price ? Math.round(((prod.mrp - prod.price) / prod.mrp) * 100) : 0;

                  return (
                    <div
                      key={prod.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col justify-between hover:border-indigo-300 transition"
                    >
                      <div>
                        <div className="relative h-44 bg-gradient-to-br from-slate-100 to-indigo-50 flex items-center justify-center overflow-hidden">
                          {prod.image ? (
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Smartphone className="w-14 h-14 text-indigo-300" />
                          )}
                          <span className="absolute top-2.5 left-2.5 bg-slate-900/80 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                            {prod.category}
                          </span>
                          {discountPct > 0 && (
                            <span className="absolute bottom-2.5 left-2.5 bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
                              {discountPct}% OFF
                            </span>
                          )}
                          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleLike(prod.id)}
                              className={`p-2 rounded-full shadow-xs transition ${
                                isLiked
                                  ? 'bg-rose-500 text-white'
                                  : 'bg-white/90 text-slate-700 hover:bg-white'
                              }`}
                              aria-label="Like product"
                            >
                              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() => shareProductOnWhatsApp(prod)}
                              className="p-2 rounded-full bg-white/90 hover:bg-white text-emerald-700 shadow-xs transition"
                              aria-label="Share on WhatsApp"
                            >
                              <Share2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="p-4 space-y-1.5">
                          <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                            {prod.name}
                          </h3>
                          {prod.condition && (
                            <p className="text-xs font-semibold text-indigo-800 bg-indigo-50 inline-block px-2 py-0.5 rounded-md">
                              {prod.condition}
                            </p>
                          )}
                          <p className="text-xs text-slate-500 line-clamp-2">{prod.description}</p>
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-3">
                        <div className="flex items-baseline justify-between">
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-extrabold text-slate-900">
                              {formatINR(prod.price)}
                            </span>
                            {prod.mrp > prod.price && (
                              <span className="text-xs text-slate-400 line-through">
                                {formatINR(prod.mrp)}
                              </span>
                            )}
                          </div>
                          <span
                            className={`text-[11px] font-bold ${
                              prod.inStock ? 'text-emerald-700' : 'text-rose-600'
                            }`}
                          >
                            {prod.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={!prod.inStock}
                            onClick={() => addToCart(prod, false)}
                            className="py-2 px-3 rounded-xl border border-indigo-700 text-indigo-800 hover:bg-indigo-50 disabled:opacity-40 text-xs font-bold transition"
                          >
                            Add to Cart
                          </button>
                          <button
                            type="button"
                            disabled={!prod.inStock}
                            onClick={() => addToCart(prod, true)}
                            className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold transition"
                          >
                            Buy Now
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* CART VIEW */}
        {activeTab === 'cart' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Your Shopping Cart ({cartCount})</h2>
              <button
                onClick={() => setActiveTab('home')}
                className="text-xs font-bold text-indigo-700 hover:underline inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-10 space-y-3">
                <ShoppingCart className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-600">Your cart is empty.</p>
                <button
                  onClick={() => setActiveTab('home')}
                  className="px-4 py-2 rounded-xl bg-indigo-700 text-white text-xs font-bold"
                >
                  Browse Phones & Accessories
                </button>
              </div>
            ) : (
              <>
                <div className="divide-y divide-slate-100">
                  {cart.map(({ product, qty }) => (
                    <div key={product.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 truncate">{product.name}</p>
                        <p className="text-xs text-slate-500">
                          {formatINR(product.price)} each • Subtotal:{' '}
                          <strong className="text-slate-800">{formatINR(product.price * qty)}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => updateCartQty(product.id, -1)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-sm"
                        >
                          -
                        </button>
                        <span className="text-sm font-bold w-5 text-center">{qty}</span>
                        <button
                          onClick={() => updateCartQty(product.id, 1)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-sm"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500">Total Payable</p>
                    <p className="text-xl font-extrabold text-slate-900">{formatINR(cartSubtotal)}</p>
                    <p className="text-[11px] text-emerald-700 font-semibold">
                      Cash on Delivery & Online UPI ({settings.upiId}) supported
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setDeliveryName((prev) => prev || customer.name);
                      setDeliveryPhone((prev) => prev || customer.phone);
                      setLastOrder(null);
                      setCheckoutOpen(true);
                    }}
                    className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md"
                  >
                    Proceed to Buy (COD / UPI)
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ORDERS VIEW */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">My Orders</h2>
                <p className="text-xs text-slate-500">
                  Logged in as {customer.name} (+91 {customer.phone})
                </p>
              </div>
              <button
                onClick={handleCustomerLogout}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
              >
                Switch / Logout
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-500">
                No orders placed yet. Add items to cart and checkout with Cash on Delivery or UPI.
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div key={ord.id} className="border border-slate-200 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-indigo-900">Order #{ord.id}</span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800">
                        {ord.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{ord.createdAt}</p>
                    <div className="text-xs text-slate-700 space-y-1">
                      {ord.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {item.name} × {item.qty}
                          </span>
                          <span>{formatINR(item.price * item.qty)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-600">
                        Payment: <strong>{ord.paymentMethod}</strong>
                      </span>
                      <span className="font-extrabold text-sm text-slate-900">{formatINR(ord.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* CHECKOUT MODAL (COD & UPI) */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl shadow-2xl">
            <div className="bg-indigo-900 text-white px-5 py-4 flex items-center justify-between sticky top-0 z-10">
              <h3 className="font-bold text-base">
                {lastOrder ? `Order Confirmed (#${lastOrder.id})` : 'Checkout — Surya Mobile'}
              </h3>
              <button
                onClick={() => {
                  setCheckoutOpen(false);
                  setLastOrder(null);
                }}
                className="p-1.5 rounded-full bg-white/15 hover:bg-white/25"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {lastOrder ? (
              <div className="p-5 space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs text-emerald-950">
                    <p className="font-bold text-sm">Thank you, {lastOrder.customerName}!</p>
                    <p>
                      Order <strong>#{lastOrder.id}</strong> for <strong>{formatINR(lastOrder.total)}</strong> via{' '}
                      <strong>{lastOrder.paymentMethod}</strong> is recorded.
                    </p>
                    <p>Tap below to send order details on WhatsApp to {STORE_NAME}.</p>
                  </div>
                </div>

                <a
                  href={buildOrderWhatsAppLink(lastOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  Confirm Order on WhatsApp ({settings.whatsapp})
                </a>

                <button
                  onClick={() => {
                    setCheckoutOpen(false);
                    setLastOrder(null);
                    setActiveTab('orders');
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
                >
                  View in My Orders
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="p-5 space-y-4">
                <div className="bg-slate-50 rounded-xl p-3 flex items-center justify-between border border-slate-200">
                  <span className="text-xs font-semibold text-slate-600">Total Amount</span>
                  <span className="text-lg font-extrabold text-indigo-950">{formatINR(cartSubtotal)}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={deliveryName}
                      onChange={(e) => setDeliveryName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      value={deliveryPhone}
                      onChange={(e) => setDeliveryPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Village / Area / Landmark *</label>
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="e.g. Near Main Market, Gunpur"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
                    <input
                      type="text"
                      value={deliveryPincode}
                      onChange={(e) => setDeliveryPincode(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                {/* Payment Method Selection */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">Select Payment Method</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition ${
                        paymentMethod === 'COD'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <Banknote className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-xs font-extrabold">Cash on Delivery</p>
                        <p className="text-[10px] text-slate-500">Pay when received</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('UPI')}
                      className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition ${
                        paymentMethod === 'UPI'
                          ? 'border-indigo-700 bg-indigo-50 text-indigo-950'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <CreditCard className="w-5 h-5 text-indigo-700 shrink-0" />
                      <div>
                        <p className="text-xs font-extrabold">Online UPI</p>
                        <p className="text-[10px] text-slate-500">GPay / PhonePe / Paytm</p>
                      </div>
                    </button>
                  </div>
                </div>

                {paymentMethod === 'UPI' && (
                  <div className="bg-indigo-50/80 border border-indigo-200 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold text-indigo-900 uppercase">Pay to UPI ID</p>
                        <p className="text-sm font-extrabold text-slate-900 select-all">{settings.upiId}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(settings.upiId, 'UPI ID')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copy UPI
                      </button>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3 rounded-xl border border-indigo-100">
                      <img
                        src={upiQrUrl}
                        alt="UPI QR Code"
                        className="w-28 h-28 rounded-lg border border-slate-200 shrink-0"
                      />
                      <div className="space-y-2 text-center sm:text-left flex-1">
                        <p className="text-xs text-slate-600">
                          Scan QR or tap below to pay <strong>{formatINR(cartSubtotal)}</strong> via any UPI app.
                        </p>
                        <a
                          href={upiIntentUrl}
                          className="inline-block w-full text-center py-2 px-3 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold"
                        >
                          Open UPI App ({formatINR(cartSubtotal)})
                        </a>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        UPI UTR / Transaction Ref (Optional)
                      </label>
                      <input
                        type="text"
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        placeholder="Enter 12-digit UTR number"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md"
                >
                  Place Order ({paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online UPI'})
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 shadow-lg">
        <div className="max-w-5xl mx-auto grid grid-cols-4">
          <button
            onClick={() => setActiveTab('home')}
            className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] font-bold ${
              activeTab === 'home' ? 'text-indigo-700' : 'text-slate-500'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </button>
          <button
            onClick={() => setActiveTab('liked')}
            className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] font-bold ${
              activeTab === 'liked' ? 'text-indigo-700' : 'text-slate-500'
            }`}
          >
            <Heart className="w-5 h-5" />
            <span>Liked ({likedIds.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('cart')}
            className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] font-bold ${
              activeTab === 'cart' ? 'text-indigo-700' : 'text-slate-500'
            }`}
          >
            <ShoppingCart className="w-5 h-5" />
            <span>Cart ({cartCount})</span>
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] font-bold ${
              activeTab === 'orders' ? 'text-indigo-700' : 'text-slate-500'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span>Orders ({orders.length})</span>
          </button>
        </div>
      </nav>

      {renderAdminModal()}
    </div>
  );
}
