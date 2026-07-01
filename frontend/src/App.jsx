import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, 
  ShoppingCart, 
  User, 
  Plus, 
  Minus, 
  Trash2, 
  LogOut, 
  CreditCard, 
  Package, 
  Search, 
  Filter, 
  CheckCircle, 
  Clock, 
  Truck, 
  PlusCircle, 
  ShieldAlert,
  Star,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Heart,
  Percent,
  X,
  Sparkles,
  ShoppingBag as BagIcon,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';

const API_BASE = 'http://localhost:8080';

const colorMap = {
  'Yellow': '#eab308',
  'Green': '#10b981',
  'Blue': '#3b82f6',
  'White': '#ffffff',
  'Black': '#111827',
  'Rose': '#f43f5e',
  'Graphite': '#4b5563',
  'Silver': '#cbd5e1',
  'Midnight': '#0f172a',
  'Starlight': '#fafaf9',
  'Charcoal': '#374151',
  'Walnut': '#78350f',
  'Ivory': '#fef3c7',
  'Sage': '#86efac',
  'Paperback': '#d97706',
  'Hardcover': '#1e3a8a',
  'Digital Edition': '#06b6d4',
  'Default': '#6366f1'
};

const getProductVariations = (product) => {
  if (!product) return { colors: [], sizes: [] };
  
  if (product.category === 'Clothing') {
    return {
      colors: ['Yellow', 'Green', 'Blue', 'White', 'Black', 'Rose'],
      sizes: ['XS', 'S', 'M', 'L', 'XL']
    };
  }
  if (product.category === 'Electronics') {
    return {
      colors: ['Graphite', 'Silver', 'Midnight', 'Starlight'],
      sizes: ['Standard', 'Pro', 'Max']
    };
  }
  if (product.category === 'Home') {
    return {
      colors: ['Charcoal', 'Walnut', 'Ivory', 'Sage'],
      sizes: ['Standard', 'Premium']
    };
  }
  if (product.category === 'Books') {
    return {
      colors: ['Paperback', 'Hardcover', 'Digital Edition'],
      sizes: ['Single Copy', 'Box Set']
    };
  }
  
  return {
    colors: ['Default'],
    sizes: ['Standard']
  };
};

export default function App() {
  // App States
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('shop'); // shop, orders, admin
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Splash Screen States
  const [isSplashing, setIsSplashing] = useState(true);
  const [splashProgress, setSplashProgress] = useState(0);

  // Theme State
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');

  // Auth Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Auth Form State
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [regFullName, setRegFullName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddressLine, setRegAddressLine] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regState, setRegState] = useState('');
  const [regPincode, setRegPincode] = useState('');

  // Shop Catalog State
  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [search, setSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(['All', 'Electronics', 'Clothing', 'Home', 'Books']);

  // Wishlist State (Synced with localStorage)
  const [wishlist, setWishlist] = useState(JSON.parse(localStorage.getItem('wishlist') || '[]'));
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Cart State
  const [cart, setCart] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Checkout State
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [shippingAddress, setShippingAddress] = useState('');
  const [checkoutStep, setCheckoutStep] = useState(1); // 1: Address, 2: Payment
  const [paymentIntent, setPaymentIntent] = useState(null);
  
  // Payment Simulation Card State
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('242');
  const [cardName, setCardName] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card'); // card, upi, banking, cod
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay'); // gpay, phonepe, paytm, razorpay
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('sbi'); // sbi, hdfc, icici, axis
  const [bankAccount, setBankAccount] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [selectedDetailProduct, setSelectedDetailProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState('Yellow');
  const [selectedSize, setSelectedSize] = useState('9-10 Y');
  const [isAllMenuOpen, setIsAllMenuOpen] = useState(false);
  const [activeTrailerModal, setActiveTrailerModal] = useState(null);
  const audioRef = useRef(null);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [showInvoiceModal, setShowInvoiceModal] = useState(null);
  const [musicPlayingTrack, setMusicPlayingTrack] = useState({
    title: 'Aetherwave Cyberbeats',
    artist: 'Antigravity Studio',
    album: 'Neon Horizon',
    cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=300',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    isPlaying: false
  });
  const [giftCardConfig, setGiftCardConfig] = useState({ amount: 50, theme: 'Celebration', email: '', message: '' });
  const [giftCardSuccess, setGiftCardSuccess] = useState(false);
  const [rechargeConfig, setRechargeConfig] = useState({ mobile: '', carrier: 'Verizon 5G', plan: '$25 Unlimited 5G Data' });
  const [rechargeSuccess, setRechargeSuccess] = useState(false);
  const [b2bConfig, setB2BConfig] = useState({ category: 'Electronics', quantity: 250, company: '', taxId: '' });
  const [b2bQuoteSubmitted, setB2BQuoteSubmitted] = useState(false);
  const [csInput, setCsInput] = useState('');
  const [csMessages, setCsMessages] = useState([
    { sender: 'bot', text: 'Hello! I am your Antigravity Support Assistant. How can I help you today?' }
  ]);
  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [reviewPhoto, setReviewPhoto] = useState('');
  const [reviewsMap, setReviewsMap] = useState(() => {
    const saved = localStorage.getItem('product_reviews');
    if (saved) return JSON.parse(saved);
    return {
      p9: [
        {
          id: 'r1',
          username: 'Prabhjeet Kaur Sandhu',
          rating: 5,
          date: '30 March 2026',
          title: 'Satisfied',
          content: 'Very good fabric. Fits my son perfectly. Will buy again!',
          verified: true,
          color: 'White',
          size: '9 Years-10 Years',
          photos: ['https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&q=80&w=200']
        },
        {
          id: 'r2',
          username: 'Manoj D.',
          rating: 4,
          date: '13 November 2025',
          title: 'Good Decision',
          content: 'Good decision, actually bought this for my son for one day function purpose but it is really good to have occasionally in traditional dressing.',
          verified: true,
          color: 'White',
          size: '13 Years-14 Years',
          photos: ['https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&q=80&w=200']
        }
      ]
    };
  });

  // Order State
  const [orders, setOrders] = useState([]);

  // Admin Form State
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCategory, setProdCategory] = useState('Electronics');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodRating, setProdRating] = useState('4.5');
  const [editingProdId, setEditingProdId] = useState(null);

  // Hero Carousel State
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (audioRef.current) {
      if (musicPlayingTrack.isPlaying) {
        audioRef.current.play().catch(err => console.log('Audio playback waiting for user click:', err));
      } else {
        audioRef.current.pause();
      }
    }
  }, [musicPlayingTrack]);

  const promoSlides = [
    {
      id: 1,
      title: "Elevated Smart Tech Fest",
      subtitle: "Exclusive 10% discount using card mock-pay",
      badge: "TECH SALE",
      bg: "linear-gradient(135deg, #1e1b4b 0%, #1e3a8a 100%)",
      buttonText: "Shop Gadgets",
      category: "Electronics",
      tagline: "Unleash high performance"
    },
    {
      id: 2,
      title: "Signature Summer Collection",
      subtitle: "Explore professional-grade design fashion lines",
      badge: "SEASONAL",
      bg: "linear-gradient(135deg, #581c87 0%, #3b0764 100%)",
      buttonText: "Browse Fashion",
      category: "Clothing",
      tagline: "Trending now"
    },
    {
      id: 3,
      title: "Aesthetic Modern Living",
      subtitle: "Transform your workspace & home decor",
      badge: "INTERIOR",
      bg: "linear-gradient(135deg, #064e3b 0%, #022c22 100%)",
      buttonText: "Revamp Home",
      category: "Home",
      tagline: "Curated with comfort"
    }
  ];

  // Splash Screen progress ticker
  useEffect(() => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      if (progress >= 100) {
        clearInterval(interval);
        setSplashProgress(100);
        setTimeout(() => {
          setIsSplashing(false);
        }, 300);
      } else {
        setSplashProgress(progress);
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  // Theme application and device listener
  useEffect(() => {
    localStorage.setItem('theme', theme);
    const applyTheme = () => {
      const isDarkSystem = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (theme === 'light' || (theme === 'system' && !isDarkSystem)) {
        document.documentElement.classList.add('light-theme');
      } else {
        document.documentElement.classList.remove('light-theme');
      }
    };
    applyTheme();

    if (theme === 'system') {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      media.addEventListener('change', applyTheme);
      return () => media.removeEventListener('change', applyTheme);
    }
  }, [theme]);

  // Set Auth headers
  const getHeaders = () => {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  // Auto rotate banner carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % promoSlides.length);
    }, 5500);
    return () => clearInterval(interval);
  }, []);

  // Sync wishlist to local storage
  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Sync reviews to local storage
  useEffect(() => {
    localStorage.setItem('product_reviews', JSON.stringify(reviewsMap));
  }, [reviewsMap]);

  // Initial Load and Auth check
  useEffect(() => {
    if (token) {
      fetchUserProfile();
      fetchCart();
      fetchOrders();
    } else {
      setUser(null);
      setCart(null);
      setOrders([]);
    }
    fetchProducts();
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchRecommendations();
    } else {
      setRecommendations([]);
    }
  }, [token, products]);

  const getSearchSuggestions = () => {
    if (!search || !search.trim()) return [];
    const s = search.trim().toLowerCase();
    const suggestionsMap = new Map();

    categories.forEach(cat => {
      if (cat !== 'All' && cat.toLowerCase().includes(s)) {
        suggestionsMap.set('cat_' + cat, { type: 'Category', text: cat, icon: '🏷️' });
      }
    });

    products.forEach(p => {
      if (p.name && p.name.toLowerCase().includes(s)) {
        suggestionsMap.set('prod_' + p.id, { type: 'Product', text: p.name, icon: '🛍️' });
      }
    });

    return Array.from(suggestionsMap.values()).slice(0, 6);
  };

  const executeSearch = (overrideTerm) => {
    const term = (overrideTerm !== undefined ? overrideTerm : search || '').trim().toLowerCase();
    setActiveTab('shop');
    setIsCheckingOut(false);
    setShowSuggestions(false);

    if (!term) {
      setSelectedCategory('All');
      fetchProducts();
      return;
    }

    const matchedCat = categories.find(c => c.toLowerCase() === term);
    if (matchedCat) {
      setSelectedCategory(matchedCat);
      fetchProducts();
      return;
    }

    const matchedProd = products.find(p => p.name && p.name.toLowerCase() === term);
    if (matchedProd) {
      setSelectedCategory('All');
      setSelectedDetailProduct(matchedProd);
      const vars = getProductVariations(matchedProd);
      setSelectedColor(vars.colors[0] || 'Default');
      setSelectedSize(vars.sizes[0] || 'Standard');
      return;
    }

    setSelectedCategory('All');
    fetchProducts();
  };

  // Fetch functions
  const fetchUserProfile = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/me`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        handleLogout();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const url = new URL(`${API_BASE}/api/v1/products`);
      if (selectedCategory !== 'All') url.searchParams.append('category', selectedCategory);
      if (search) url.searchParams.append('search', search);

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/products/recommendations`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCart = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/cart`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/orders`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger catalog refetch when filters change
  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, search]);

  // Handlers
  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAuthError('');
    const path = isRegister ? 'register' : 'login';
    const payload = isRegister 
      ? { username, email, password, role, fullName: regFullName, phone: regPhone, addressLine: regAddressLine, city: regCity, state: regState, pincode: regPincode } 
      : { username, password };

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        if (data.addressLine || data.city) {
          const fullAddr = `${data.fullName || data.username}, ${data.addressLine || ''}, ${data.city || ''}, ${data.state || ''} - ${data.pincode || ''} (Phone: ${data.phone || ''})`;
          setShippingAddress(fullAddr);
        }
        setUsername('');
        setEmail('');
        setPassword('');
      } else {
        setAuthError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setAuthError('Connection failed to API Gateway.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setCart(null);
    setOrders([]);
    setActiveTab('shop');
  };

  const addToCart = async (product) => {
    if (!token) {
      alert('Please log in first!');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/v1/cart`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          imageUrl: product.imageUrl
        })
      });
      if (res.ok) {
        fetchCart();
        setIsCartOpen(true); // Open the drawer immediately on add to cart (Real-time Feedback!)
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateCartQty = async (item, diff) => {
    const newQty = item.quantity + diff;
    if (newQty <= 0) {
      try {
        await fetch(`${API_BASE}/api/v1/cart/${item.productId}`, {
          method: 'DELETE',
          headers: getHeaders()
        });
        fetchCart();
      } catch (err) {
        console.error(err);
      }
    } else {
      try {
        await fetch(`${API_BASE}/api/v1/cart`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: diff,
            imageUrl: item.imageUrl
          })
        });
        fetchCart();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const initiateCheckout = () => {
    setIsCartOpen(false);
    setIsCheckingOut(true);
    setCheckoutStep(1);
    setPaymentSuccess(false);
  };

  const submitAddress = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/orders`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ shippingAddress })
      });
      const data = await res.json();
      if (res.ok) {
        setPaymentIntent(data);
        setCheckoutStep(2);
      } else {
        alert(data.error || 'Failed to initiate order');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatePayment = async () => {
    if (paymentMethod === 'upi' && !upiId.trim()) {
      alert('Please enter a valid UPI ID (e.g., user@upi)');
      return;
    }
    if (paymentMethod === 'banking') {
      if (!selectedBank) {
        alert('Please select a bank');
        return;
      }
      if (!bankAccount.trim() || bankAccount.length < 9 || bankAccount.length > 18) {
        alert('Please enter a valid 9-18 digit Account Number');
        return;
      }
      const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;
      if (!ifscPattern.test(bankIfsc)) {
        alert('Please enter a valid 11-digit IFSC code (e.g. HDFC0001234)');
        return;
      }
    }
    setPaymentLoading(true);
    // Open 3D Secure / Bank OTP Verification for realistic bank authorization
    setTimeout(() => {
      setPaymentLoading(false);
      setShowOtpModal(true);
    }, 1000);
  };

  const handleConfirmOtp = async () => {
    if (!otpValue || otpValue.length < 4) {
      alert('Please enter a valid 4 to 6-digit OTP code sent by your bank');
      return;
    }
    setPaymentLoading(true);
    setShowOtpModal(false);
    try {
      const res = await fetch(`${API_BASE}/api/v1/payments/simulate-success?paymentIntentId=${paymentIntent.paymentIntentId}`, {
        method: 'POST',
        headers: getHeaders()
      });
      if (res.ok) {
        setTimeout(() => {
          setPaymentLoading(false);
          setPaymentSuccess(true);
          setOtpValue('');
          fetchCart();
          fetchOrders();
          fetchRecommendations();
        }, 1200);
      }
    } catch (err) {
      console.error(err);
      setPaymentLoading(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    const productPayload = {
      name: prodName,
      description: prodDesc,
      price: parseFloat(prodPrice),
      category: prodCategory,
      imageUrl: prodImageUrl || 'https://placehold.co/300x300/1e1b4b/ffffff?text=Product',
      stock: parseInt(prodStock),
      rating: parseFloat(prodRating)
    };

    try {
      let res;
      if (editingProdId) {
        res = await fetch(`${API_BASE}/api/v1/products/${editingProdId}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(productPayload)
        });
      } else {
        res = await fetch(`${API_BASE}/api/v1/products`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(productPayload)
        });
      }

      if (res.ok) {
        setProdName('');
        setProdDesc('');
        setProdPrice('');
        setProdImageUrl('');
        setProdStock('');
        setEditingProdId(null);
        fetchProducts();
        alert('Product saved successfully!');
      } else {
        const errData = await res.json();
        alert(errData.error || 'Admin action failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`${API_BASE}/api/v1/products/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      if (res.ok) {
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminUpdateStatus = async (orderId, currentStatus) => {
    let nextStatus = 'SHIPPED';
    if (currentStatus === 'PENDING') nextStatus = 'PAID';
    else if (currentStatus === 'PAID') nextStatus = 'SHIPPED';
    else if (currentStatus === 'SHIPPED') nextStatus = 'DELIVERED';
    else return;

    try {
      const res = await fetch(`${API_BASE}/api/v1/orders/${orderId}/status?status=${nextStatus}`, {
        method: 'PUT',
        headers: getHeaders()
      });
      if (res.ok) {
        fetchOrders();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleWishlist = (product) => {
    if (wishlist.some(item => item.id === product.id)) {
      setWishlist(wishlist.filter(item => item.id !== product.id));
    } else {
      setWishlist([...wishlist, product]);
    }
  };

  // Compute stats
  const cartItemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const cartSubtotal = cart?.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0;
  
  // Real-time Shipping calculations
  const FREE_SHIPPING_LIMIT = 50.00;
  const remainingForFreeShipping = Math.max(FREE_SHIPPING_LIMIT - cartSubtotal, 0);
  const shippingFee = cartSubtotal >= FREE_SHIPPING_LIMIT || cartSubtotal === 0 ? 0.00 : 5.00;
  const estimatedTax = cartSubtotal * 0.08; // 8% Tax
  const cartGrandTotal = cartSubtotal + shippingFee + estimatedTax;

  const percentToFreeShipping = Math.min((cartSubtotal / FREE_SHIPPING_LIMIT) * 100, 100);

  // Render Category circular badges
  const categoryMetadata = {
    'All': { emoji: '🌎', color: 'rgba(99, 102, 241, 0.15)' },
    'Electronics': { emoji: '💻', color: 'rgba(168, 85, 247, 0.15)' },
    'Clothing': { emoji: '👕', color: 'rgba(236, 72, 153, 0.15)' },
    'Home': { emoji: '🛋️', color: 'rgba(16, 185, 129, 0.15)' },
    'Books': { emoji: '📚', color: 'rgba(245, 158, 11, 0.15)' }
  };

  if (isSplashing) {
    return (
      <div className="splash-container">
        <div className="splash-logo-pulse" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 30px rgba(79,70,229,0.5)'
          }}>
            <ShoppingBag size={54} color="#ffffff" />
          </div>
          <h1 style={{
            fontSize: '44px',
            fontWeight: 800,
            marginTop: '25px',
            background: 'linear-gradient(to right, #ffffff, #a855f7)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.03em'
          }}>
            AetherShop
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginTop: '6px' }}>
            Premium Microservices Cloud Commerce
          </p>
        </div>
        <div className="splash-progress-track">
          <div className="splash-progress-bar" style={{ width: `${splashProgress}%` }}></div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.mainLayout}>
      {/* TOP ANNOUNCEMENT BAR (Flipkart style) */}
      <div style={styles.announcementBar}>
        <Percent size={14} style={{ marginRight: '6px' }} />
        <span>LIMITED TIME: Free delivery on all orders above $50.00! Checkout with simulated card.</span>
      </div>

      {/* HEADER NAVBAR */}
      <header className="glass-panel" style={styles.header}>
        <div style={styles.logoGroup} onClick={() => { setActiveTab('shop'); setIsCheckingOut(false); }}>
          <div style={styles.logoIconBg}>
            <ShoppingBag size={24} color="#ffffff" />
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.03em' }}>
            Aether<span style={{ color: 'var(--accent-secondary)' }}>Shop</span>
          </h2>
        </div>

        <button 
          className="btn-secondary" 
          onClick={() => setIsAllMenuOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, padding: '10px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '8px', cursor: 'pointer', outline: 'none' }}
        >
          <span>☰ All</span>
        </button>

        {!isCheckingOut && (
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              executeSearch();
            }}
            style={styles.searchBar}
          >
            <Search size={18} style={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Search premium products, brands and categories..." 
              value={search}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowSuggestions(true);
                if (e.target.value) setSelectedCategory('All');
              }}
              style={styles.searchInput}
            />
            <button
              type="submit"
              style={{
                background: 'var(--accent-primary)',
                border: 'none',
                borderRadius: '20px',
                padding: '6px 14px',
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 600,
                fontSize: '13px',
                marginLeft: '8px',
                transition: 'var(--transition-smooth)'
              }}
              title="Search"
            >
              <Search size={14} />
              <span>Search</span>
            </button>

            {/* AUTOCOMPLETE SUGGESTIONS DROPDOWN */}
            {showSuggestions && search.trim().length > 0 && getSearchSuggestions().length > 0 && (
              <div style={styles.suggestionsDropdown}>
                <div style={{ padding: '8px 14px', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700, borderBottom: '1px solid var(--border-glass)' }}>
                  Related Suggestions
                </div>
                {getSearchSuggestions().map((item, idx) => (
                  <div
                    key={idx}
                    style={styles.suggestionItem}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearch(item.text);
                      setShowSuggestions(false);
                    }}
                  >
                    <span style={{ fontSize: '14px' }}>{item.icon}</span>
                    <span style={{ flex: 1, color: 'white', fontSize: '13px', fontWeight: 500 }}>{item.text}</span>
                    <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)' }}>{item.type}</span>
                  </div>
                ))}
              </div>
            )}
          </form>
        )}

        <div style={styles.headerActions}>

          {['video', 'music', 'giftcards', 'launchpad', 'b2b', 'customer_service', 'bestsellers', 'newreleases', 'smartaudio', 'smarttv', 'ereaders', 'audiobooks', 'mobiles', 'appliances', 'mens_fashion', 'womens_fashion'].includes(activeTab) && (
            <button 
              className="btn-secondary" 
              style={styles.activeTabBtn}
            >
              <span>
                {activeTab === 'video' ? '📺 Video Streaming' :
                 activeTab === 'music' ? '🎧 Music Hub' :
                 activeTab === 'giftcards' ? '🎁 Gift Cards' :
                 activeTab === 'launchpad' ? '🚀 Launchpad' :
                 activeTab === 'b2b' ? '🏢 B2B Procurement' :
                 activeTab === 'customer_service' ? '💬 AI Customer Service' :
                 activeTab === 'bestsellers' ? '⭐ Best Sellers' :
                 activeTab === 'newreleases' ? '🔥 New Releases' :
                 activeTab === 'smartaudio' ? '🔊 Smart Speakers & Audio' :
                 activeTab === 'smarttv' ? '📺 Smart TV Devices' :
                 activeTab === 'ereaders' ? '📚 E-Readers & eBooks' :
                 activeTab === 'audiobooks' ? '🎧 Audible Audiobooks' :
                 activeTab === 'mobiles' ? '📱 Mobiles & Computers' :
                 activeTab === 'appliances' ? '⚡ TV & Appliances' :
                 activeTab === 'mens_fashion' ? '👔 Men\'s Fashion' : '👗 Women\'s Fashion'}
              </span>
            </button>
          )}
          
          <button 
            className="btn-secondary" 
            onClick={() => { 
              if (!token) {
                setIsAuthModalOpen(true);
              } else {
                setActiveTab('orders'); 
                setIsCheckingOut(false); 
              }
            }}
            style={activeTab === 'orders' ? styles.activeTabBtn : styles.inactiveTabBtn}
          >
            <Package size={17} />
            <span>Orders</span>
          </button>

          {token && user?.role === 'ROLE_ADMIN' && (
            <button 
              className="btn-secondary" 
              onClick={() => { setActiveTab('admin'); setIsCheckingOut(false); }}
              style={activeTab === 'admin' ? styles.activeTabAdminBtn : styles.inactiveTabBtn}
            >
              <ShieldAlert size={17} color="var(--accent-gold)" />
              <span>Admin Panel</span>
            </button>
          )}

          <div style={styles.headerDivider}></div>

          {/* Theme Toggler Button */}
          <button 
            className="btn-secondary" 
            onClick={() => {
              if (theme === 'dark') setTheme('light');
              else if (theme === 'light') setTheme('system');
              else setTheme('dark');
            }}
            style={{ ...styles.navWishlistBtn, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title={`Toggle Theme (Current: ${theme})`}
          >
            {theme === 'light' ? <Sun size={17} /> : theme === 'dark' ? <Moon size={17} /> : <Monitor size={17} />}
          </button>

          {/* Wishlist Button */}
          <button 
            className="btn-secondary" 
            style={styles.navWishlistBtn} 
            onClick={() => {
              if (!token) setIsAuthModalOpen(true);
              else setIsWishlistOpen(true);
            }}
          >
            <Heart size={18} style={{ fill: wishlist.length > 0 ? 'var(--accent-pink)' : 'none', color: wishlist.length > 0 ? 'var(--accent-pink)' : 'white' }} />
            {wishlist.length > 0 && <span style={styles.wishlistBadge}>{wishlist.length}</span>}
          </button>

          {/* Real-time Cart Trigger Button */}
          <button 
            className="btn-primary" 
            onClick={() => {
              if (!token) setIsAuthModalOpen(true);
              else setIsCartOpen(true);
            }} 
            style={styles.cartTriggerBtn}
          >
            <ShoppingCart size={18} />
            <span style={{ fontWeight: 700 }}>Cart</span>
            {cartItemCount > 0 && <span style={styles.cartBadge}>{cartItemCount}</span>}
          </button>

          {token && user ? (
            <>
              <div style={styles.profileBadge}>
                <User size={15} color="var(--text-secondary)" />
                <span style={{ fontWeight: 600 }}>{user?.username}</span>
                <span style={{ 
                  ...styles.roleTag,
                  background: user?.role === 'ROLE_ADMIN' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                  color: user?.role === 'ROLE_ADMIN' ? 'var(--accent-gold)' : 'var(--accent-primary)'
                }}>
                  {user?.role === 'ROLE_ADMIN' ? 'Admin' : 'Customer'}
                </span>
              </div>
              <button className="btn-secondary" onClick={handleLogout} style={styles.logoutBtn} title="Sign Out">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <button className="btn-primary" onClick={() => setIsAuthModalOpen(true)}>
              <User size={15} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </header>

      <div style={styles.bodyContent}>
        {/* CHECKOUT FLOW */}
        {isCheckingOut ? (
          <div style={styles.checkoutLayout} className="animate-fade-in">
            <div className="glass-panel" style={styles.checkoutBox}>
              <div style={styles.checkoutHeader}>
                <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Secure Gateway Checkout</h2>
                <div style={styles.checkoutStepsIndicator}>
                  <span style={checkoutStep >= 1 ? styles.stepActive : styles.stepInactive}>1. Shipping</span>
                  <ChevronRight size={14} color="var(--text-muted)" />
                  <span style={checkoutStep >= 2 ? styles.stepActive : styles.stepInactive}>2. Payment</span>
                </div>
              </div>

              {checkoutStep === 1 ? (
                <form onSubmit={submitAddress} style={styles.addressForm}>
                  <div style={styles.formGroup}>
                    <label style={styles.inputLabel}>Shipping Destination Address</label>
                    <textarea 
                      className="input-field" 
                      style={{ height: '110px', resize: 'none', lineHeight: '1.4' }}
                      placeholder="Street address, City, State, ZIP code (e.g. 123 Main St, New York, NY 10001)"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      required
                    ></textarea>
                  </div>
                  <div style={styles.checkoutButtons}>
                    <button type="button" className="btn-secondary" onClick={() => setIsCheckingOut(false)}>
                      Return to Shop
                    </button>
                    <button type="submit" className="btn-primary">
                      <span>Proceed to Payment</span>
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </form>
              ) : (
                <div style={styles.paymentSection}>
                  {paymentSuccess ? (
                    <div style={styles.paymentSuccessSplash} className="animate-fade-in">
                      <div style={styles.successIconRing}>
                        <CheckCircle size={54} color="var(--accent-emerald)" />
                      </div>
                      <h3 style={{ marginTop: '20px', fontSize: '22px', fontWeight: 700 }}>Payment Authorized & Verified!</h3>
                      <p style={{ color: 'var(--text-secondary)', margin: '12px 0 20px 0', fontSize: '14px', maxWidth: '360px' }}>
                        Your order <strong>#{paymentIntent?.order?.id}</strong> has been created with verified bank authorization.
                      </p>
                      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button 
                          className="btn-secondary"
                          onClick={() => setShowInvoiceModal(paymentIntent?.order)}
                          style={{ padding: '12px 20px' }}
                        >
                          📄 View Tax Invoice
                        </button>
                        <button 
                          className="btn-primary" 
                          onClick={() => { setIsCheckingOut(false); setActiveTab('orders'); }}
                          style={{ padding: '12px 20px' }}
                        >
                          <Package size={18} />
                          <span>Track Delivery</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={styles.paymentSummaryRow}>
                        <span style={{ color: 'var(--text-secondary)' }}>Amount Due:</span>
                        <span style={{ fontSize: '20px', fontWeight: 800, color: 'white' }}>
                          ${paymentIntent?.order?.totalAmount?.toFixed(2)}
                        </span>
                      </div>

                      {/* PAYMENT METHOD SELECTOR */}
                      <div style={styles.paymentMethodSelector}>
                        <button 
                          type="button"
                          style={paymentMethod === 'card' ? styles.paymentMethodTabActive : styles.paymentMethodTab}
                          onClick={() => setPaymentMethod('card')}
                        >
                          💳 Card
                        </button>
                        <button 
                          type="button"
                          style={paymentMethod === 'upi' ? styles.paymentMethodTabActive : styles.paymentMethodTab}
                          onClick={() => setPaymentMethod('upi')}
                        >
                          📱 UPI
                        </button>
                        <button 
                          type="button"
                          style={paymentMethod === 'banking' ? styles.paymentMethodTabActive : styles.paymentMethodTab}
                          onClick={() => setPaymentMethod('banking')}
                        >
                          🏦 Banking
                        </button>
                        <button 
                          type="button"
                          style={paymentMethod === 'cod' ? styles.paymentMethodTabActive : styles.paymentMethodTab}
                          onClick={() => setPaymentMethod('cod')}
                        >
                          💵 Cash Delivery
                        </button>
                      </div>

                      {/* CONDITIONAL PAYMENT FORMS */}
                      {paymentMethod === 'card' && (
                        /* PREMIUM CREDIT CARD SIMULATOR */
                        <div 
                          style={{
                            ...styles.creditCardVisual,
                            animation: paymentLoading ? 'pulseGlow 1.5s infinite' : 'none',
                            border: paymentLoading ? '2px solid var(--accent-primary)' : '1px solid var(--border-glass)'
                          }}
                        >
                          <div style={styles.ccLogoRow}>
                            <span style={styles.ccChip}></span>
                            <span style={styles.ccLogo}>Visa</span>
                          </div>
                          <div style={styles.ccNumber}>
                            <input 
                              style={styles.ccInput}
                              type="text" 
                              value={cardNumber} 
                              onChange={(e) => setCardNumber(e.target.value)}
                              placeholder="4242 4242 4242 4242"
                            />
                          </div>
                          <div style={styles.ccDetailsRow}>
                            <div style={{ flex: 1 }}>
                              <span style={styles.ccMutedText}>Expires</span>
                              <input 
                                style={{ ...styles.ccInput, width: '100%' }}
                                type="text" 
                                value={cardExpiry} 
                                onChange={(e) => setCardExpiry(e.target.value)}
                                placeholder="12/28"
                              />
                            </div>
                            <div style={{ flex: 1 }}>
                              <span style={styles.ccMutedText}>CVC</span>
                              <input 
                                style={{ ...styles.ccInput, width: '100%' }}
                                type="text" 
                                value={cardCvc} 
                                onChange={(e) => setCardCvc(e.target.value)}
                                placeholder="242"
                              />
                            </div>
                          </div>
                          <div style={{ marginTop: '10px' }}>
                            <span style={styles.ccMutedText}>Cardholder Name</span>
                            <input 
                              style={{ ...styles.ccInput, width: '100%' }}
                              type="text" 
                              placeholder="JOHN DOE"
                              value={cardName} 
                              onChange={(e) => setCardName(e.target.value)}
                            />
                          </div>
                        </div>
                      )}

                      {paymentMethod === 'upi' && (
                        <div style={styles.upiContainer} className="glass-panel">
                          <h4 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px', color: 'white', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Select UPI Wallet App</h4>
                          <div style={styles.upiAppsGrid}>
                            <button 
                              type="button"
                              style={selectedUpiApp === 'phonepe' ? styles.upiAppBtnActive : styles.upiAppBtn}
                              onClick={() => setSelectedUpiApp('phonepe')}
                            >
                              🟣 PhonePe
                            </button>
                            <button 
                              type="button"
                              style={selectedUpiApp === 'gpay' ? styles.upiAppBtnActive : styles.upiAppBtn}
                              onClick={() => setSelectedUpiApp('gpay')}
                            >
                              🔵 Google Pay
                            </button>
                            <button 
                              type="button"
                              style={selectedUpiApp === 'paytm' ? styles.upiAppBtnActive : styles.upiAppBtn}
                              onClick={() => setSelectedUpiApp('paytm')}
                            >
                              🔵 Paytm
                            </button>
                            <button 
                              type="button"
                              style={selectedUpiApp === 'razorpay' ? styles.upiAppBtnActive : styles.upiAppBtn}
                              onClick={() => setSelectedUpiApp('razorpay')}
                            >
                              💳 Razorpay
                            </button>
                          </div>
                          
                          <div style={{ marginTop: '5px' }}>
                            <label style={styles.inputLabel}>Enter UPI ID / VPA</label>
                            <input 
                              type="text" 
                              className="input-field" 
                              placeholder="user@okaxis" 
                              value={upiId} 
                              onChange={(e) => setUpiId(e.target.value)}
                              style={{ marginTop: '5px' }}
                            />
                          </div>
                        </div>
                      )}

                      {paymentMethod === 'banking' && (
                        <div style={styles.bankingContainer} className="glass-panel">
                          <h4 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '12px', color: 'white', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Choose Net Banking Account</h4>
                          <div style={styles.bankGrid}>
                            <button 
                              type="button"
                              style={selectedBank === 'sbi' ? styles.bankCardActive : styles.bankCard}
                              onClick={() => { setSelectedBank('sbi'); setBankAccount(''); setBankIfsc(''); }}
                            >
                              🏦 State Bank of India
                            </button>
                            <button 
                              type="button"
                              style={selectedBank === 'hdfc' ? styles.bankCardActive : styles.bankCard}
                              onClick={() => { setSelectedBank('hdfc'); setBankAccount(''); setBankIfsc(''); }}
                            >
                              🏦 HDFC Bank
                            </button>
                            <button 
                              type="button"
                              style={selectedBank === 'icici' ? styles.bankCardActive : styles.bankCard}
                              onClick={() => { setSelectedBank('icici'); setBankAccount(''); setBankIfsc(''); }}
                            >
                              🏦 ICICI Bank
                            </button>
                            <button 
                              type="button"
                              style={selectedBank === 'axis' ? styles.bankCardActive : styles.bankCard}
                              onClick={() => { setSelectedBank('axis'); setBankAccount(''); setBankIfsc(''); }}
                            >
                              🏦 Axis Bank
                            </button>
                          </div>
                          
                          {selectedBank && (
                            <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }} className="animate-fade-in">
                              <div>
                                <label style={styles.inputLabel}>Account Number</label>
                                <input 
                                  type="text" 
                                  className="input-field" 
                                  placeholder="Enter 9-18 digit account number" 
                                  value={bankAccount} 
                                  onChange={(e) => setBankAccount(e.target.value.replace(/\D/g, ''))}
                                  style={{ marginTop: '5px' }}
                                />
                              </div>
                              <div>
                                <label style={styles.inputLabel}>IFSC Code</label>
                                <input 
                                  type="text" 
                                  className="input-field" 
                                  placeholder="Enter IFSC (e.g. HDFC0001234)" 
                                  value={bankIfsc} 
                                  onChange={(e) => setBankIfsc(e.target.value.toUpperCase())}
                                  style={{ marginTop: '5px' }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {paymentMethod === 'cod' && (
                        <div style={styles.codContainer} className="glass-panel animate-fade-in">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-gold)' }}>
                            <span>💵</span>
                            <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Cash on Delivery (COD)</h4>
                          </div>
                          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: '1.4' }}>
                            Simulated offline delivery. Pay cash or request the delivery agent to scan a UPI QR code at the door.
                          </p>
                          <div style={{ marginTop: '8px', padding: '8px', background: 'rgba(16,185,129,0.06)', borderRadius: '6px', fontSize: '12px', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                            ✓ Free COD verification & handling guarantee.
                          </div>
                        </div>
                      )}

                      <p style={styles.sandboxHint}>
                        💡 Simulated payment sandbox. Values can be changed, click Pay to process.
                      </p>

                      <div style={styles.checkoutButtons}>
                        <button type="button" className="btn-secondary" onClick={() => setCheckoutStep(1)} disabled={paymentLoading}>
                          Back
                        </button>
                        <button type="button" className="btn-primary" onClick={handleSimulatePayment} disabled={paymentLoading} style={{ flex: 1, justifyContent: 'center' }}>
                          {paymentLoading ? <div className="spinner"></div> : (paymentMethod === 'cod' ? `Place COD Order $${paymentIntent?.order?.totalAmount?.toFixed(2)}` : `Confirm Pay $${paymentIntent?.order?.totalAmount?.toFixed(2)}`)}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* TAB ROUTING */
          <div className="animate-fade-in">
            {/* SHOP TAB */}
            {activeTab === 'shop' && (
              <div>
                {/* HERO PROMO CAROUSEL */}
                <div style={styles.heroCarouselContainer}>
                  <div 
                    style={{
                      ...styles.heroSlide,
                      background: promoSlides[currentSlide].bg
                    }}
                  >
                    <div style={styles.heroSlideText}>
                      <span style={styles.heroSlideBadge}>{promoSlides[currentSlide].badge}</span>
                      <h1 style={styles.heroSlideTitle}>{promoSlides[currentSlide].title}</h1>
                      <p style={styles.heroSlideSubtitle}>{promoSlides[currentSlide].subtitle}</p>
                      <p style={styles.heroSlideTagline}>✨ {promoSlides[currentSlide].tagline}</p>
                      <button 
                        className="btn-primary" 
                        style={{ marginTop: '20px' }}
                        onClick={() => setSelectedCategory(promoSlides[currentSlide].category)}
                      >
                        <span>{promoSlides[currentSlide].buttonText}</span>
                        <ArrowRight size={16} />
                      </button>
                    </div>
                    <div style={styles.heroSlideGraphics}>
                      {/* Decorative visuals */}
                      <Sparkles size={80} color="rgba(255,255,255,0.15)" style={{ animation: 'spin 12s linear infinite' }} />
                    </div>
                  </div>
                  
                  {/* Slider controls */}
                  <button style={{ ...styles.carouselNavBtn, left: '15px' }} onClick={() => setCurrentSlide(prev => (prev - 1 + promoSlides.length) % promoSlides.length)}>
                    <ChevronLeft size={20} />
                  </button>
                  <button style={{ ...styles.carouselNavBtn, right: '15px' }} onClick={() => setCurrentSlide(prev => (prev + 1) % promoSlides.length)}>
                    <ChevronRight size={20} />
                  </button>
                  
                  {/* Dot Indicators */}
                  <div style={styles.carouselDots}>
                    {promoSlides.map((_, i) => (
                      <span 
                        key={i} 
                        style={{
                          ...styles.carouselDot,
                          background: currentSlide === i ? 'white' : 'rgba(255,255,255,0.3)',
                          width: currentSlide === i ? '24px' : '8px'
                        }}
                        onClick={() => setCurrentSlide(i)}
                      ></span>
                    ))}
                  </div>
                </div>

                {/* CIRCULAR CATEGORIES ROW (Flipkart/Myntra style) */}
                <div style={styles.categoriesStrip}>
                  <h4 style={styles.categoriesStripTitle}>Shop by Category</h4>
                  <div style={styles.categoriesRow} className="category-scroll-container">
                    {categories.map(cat => (
                      <div 
                        key={cat} 
                        style={styles.categoryItemBubble}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        <div 
                          style={{
                            ...styles.categoryBubbleIcon,
                            background: categoryMetadata[cat]?.color || 'rgba(255,255,255,0.05)',
                            borderColor: selectedCategory === cat ? 'var(--accent-primary)' : 'var(--border-glass)',
                            transform: selectedCategory === cat ? 'scale(1.1)' : 'none',
                            boxShadow: selectedCategory === cat ? 'var(--shadow-glow)' : 'none'
                          }}
                        >
                          <span style={{ fontSize: '24px' }}>{categoryMetadata[cat]?.emoji || '🛍️'}</span>
                        </div>
                        <span 
                          style={{
                            ...styles.categoryBubbleLabel,
                            color: selectedCategory === cat ? 'var(--text-primary)' : 'var(--text-secondary)',
                            fontWeight: selectedCategory === cat ? 700 : 500
                          }}
                        >
                          {cat}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* PERSONALIZED RECOMMENDATIONS */}
                {recommendations.length > 0 && (
                  <div style={styles.recommendationsSection}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px' }}>
                      <div>
                        <h3 style={styles.sectionTitle}>
                          <Sparkles size={18} color="var(--accent-secondary)" />
                          <span>Recommended For You</span>
                        </h3>
                        <p style={styles.sectionSubtitle}>Tailored suggestions based on shopping patterns of similar profiles</p>
                      </div>
                      <span style={styles.recsCountBadge}>{recommendations.length} Items</span>
                    </div>

                    <div style={styles.recommendationsList} className="category-scroll-container">
                      {recommendations.map(prod => (
                        <div 
                          key={prod.id} 
                          className="glass-panel" 
                          style={{ ...styles.recommendationCard, cursor: 'pointer' }}
                          onClick={() => {
                            setSelectedDetailProduct(prod);
                            const vars = getProductVariations(prod);
                            setSelectedColor(vars.colors[0] || 'Default');
                            setSelectedSize(vars.sizes[0] || 'Standard');
                          }}
                        >
                          <img src={prod.imageUrl} alt={prod.name} style={styles.recommendationImg} />
                          <div style={styles.recommendationDetails}>
                            <h4 style={styles.recommendationTitle} title={prod.name}>{prod.name}</h4>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', margin: '2px 0' }}>
                              <Star size={12} style={{ fill: 'var(--accent-gold)', color: 'var(--accent-gold)' }} />
                              <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{prod.rating}</span>
                            </div>
                            <span style={styles.recommendationPrice}>${prod.price.toFixed(2)}</span>
                            <button 
                              className="btn-primary" 
                              style={styles.recommendationAddBtn}
                              onClick={(e) => { e.stopPropagation(); addToCart(prod); }}
                            >
                              Quick Add
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* MAIN CATALOG WITH SIDEBAR FILTERS AND GRID */}
                <div style={styles.shopLayout}>
                  {/* CATEGORIES SIDEBAR */}
                  <aside style={styles.sidebar}>
                    <div className="glass-panel" style={styles.sidebarBox}>
                      <h4 style={{ marginBottom: '15px', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: 700 }}>
                        <Filter size={16} color="var(--accent-primary)" />
                        <span>Filter Catalog</span>
                      </h4>
                      <div style={styles.sidebarCategoryList}>
                        {categories.map(cat => (
                          <button
                            key={cat}
                            style={selectedCategory === cat ? styles.activeCategoryBtn : styles.categoryBtn}
                            onClick={() => setSelectedCategory(cat)}
                          >
                            <span style={{ marginRight: '8px' }}>{categoryMetadata[cat]?.emoji}</span>
                            <span>{cat}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </aside>

                  {/* PRODUCTS GRID */}
                  <main style={styles.productsMain}>
                    {(() => {
                      const displayProducts = products.filter(p => {
                        if (!search) return true;
                        const s = search.toLowerCase();
                        return (p.name && p.name.toLowerCase().includes(s)) ||
                               (p.category && p.category.toLowerCase().includes(s)) ||
                               (p.description && p.description.toLowerCase().includes(s));
                      });

                      return (
                        <>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <h3 style={{ ...styles.sectionTitle, fontSize: '20px' }}>
                              <span>Discover Products</span>
                              <span style={styles.itemsCountText}>({displayProducts.length} found)</span>
                            </h3>
                            {(selectedCategory !== 'All' || search) && (
                              <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => { setSelectedCategory('All'); setSearch(''); }}>
                                Clear Filter
                              </button>
                            )}
                          </div>

                          {displayProducts.length === 0 ? (
                            <div className="glass-panel" style={styles.emptyContainer}>
                              <ShoppingBag size={48} color="var(--text-muted)" />
                              <p style={{ color: 'var(--text-secondary)', marginTop: '15px', fontSize: '15px' }}>
                                We couldn't find any products matching your selection.
                              </p>
                            </div>
                          ) : (
                            <div style={styles.productsGrid}>
                              {displayProducts.map(prod => {
                                const inWishlist = wishlist.some(item => item.id === prod.id);
                                return (
                                  <div 
                                    key={prod.id} 
                                    className="glass-card animate-fade-in" 
                                    style={{ ...styles.productCard, cursor: 'pointer' }}
                                    onClick={() => { 
                                      setSelectedDetailProduct(prod); 
                                      const vars = getProductVariations(prod);
                                      setSelectedColor(vars.colors[0] || 'Default'); 
                                      setSelectedSize(vars.sizes[0] || 'Standard'); 
                                    }}
                                  >
                                    <div style={styles.cardImageContainer}>
                                      <img src={prod.imageUrl} alt={prod.name} style={styles.productImage} />
                                      {prod.stock === 0 ? (
                                        <span style={styles.soldOutBadge}>Out of Stock</span>
                                      ) : prod.stock < 5 ? (
                                        <span style={styles.lowStockBadge}>Only {prod.stock} left</span>
                                      ) : null}
                                      
                                      <button 
                                        style={{
                                          ...styles.wishlistOverlayBtn,
                                          background: inWishlist ? 'rgba(244, 63, 94, 0.2)' : 'rgba(15, 14, 32, 0.7)',
                                          borderColor: inWishlist ? 'var(--accent-rose)' : 'var(--border-glass)'
                                        }}
                                        onClick={(e) => { e.stopPropagation(); toggleWishlist(prod); }}
                                        title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                                      >
                                        <Heart size={16} style={{ fill: inWishlist ? 'var(--accent-rose)' : 'none', color: inWishlist ? 'var(--accent-rose)' : 'white' }} />
                                      </button>
                                    </div>
                                    <div style={styles.productInfo}>
                                      <div style={styles.productCategory}>{prod.category}</div>
                                      <h3 style={styles.productTitle} title={prod.name}>{prod.name}</h3>
                                      <p style={styles.productDesc} title={prod.description}>{prod.description}</p>
                                      
                                      <div style={styles.ratingRow}>
                                        <div style={styles.stars}>
                                          {Array.from({ length: 5 }).map((_, i) => (
                                            <Star 
                                              key={i} 
                                              size={13} 
                                              style={{ 
                                                fill: i < Math.floor(prod.rating) ? 'var(--accent-gold)' : 'none', 
                                                color: i < Math.floor(prod.rating) ? 'var(--accent-gold)' : 'var(--text-muted)',
                                                marginRight: '1px'
                                              }} 
                                            />
                                          ))}
                                          <span style={{ fontSize: '12px', marginLeft: '5px', color: 'var(--text-secondary)', fontWeight: 600 }}>{prod.rating.toFixed(1)}</span>
                                        </div>
                                      </div>
                                      
                                      <div style={styles.productPriceRow}>
                                        <span style={styles.productPrice}>${prod.price.toFixed(2)}</span>
                                        <button 
                                          className="btn-primary" 
                                          style={styles.addToCartBtn}
                                          onClick={(e) => { e.stopPropagation(); addToCart(prod); }}
                                          disabled={prod.stock === 0}
                                        >
                                          <ShoppingCart size={15} />
                                          <span>{prod.stock === 0 ? 'Out of Stock' : 'Add'}</span>
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </main>
                </div>
              </div>
            )}

            {/* ORDER HISTORY VIEW */}
            {activeTab === 'orders' && (
              <div style={styles.ordersLayout}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <h3 style={styles.sectionTitle}>Your Purchase Orders</h3>
                  <span style={styles.recsCountBadge}>{orders.length} orders total</span>
                </div>
                
                {orders.length === 0 ? (
                  <div className="glass-panel" style={styles.emptyContainer}>
                    <Package size={54} color="var(--text-muted)" />
                    <p style={{ color: 'var(--text-secondary)', marginTop: '15px', fontSize: '15px' }}>You have not placed any orders yet.</p>
                    <button className="btn-primary" onClick={() => setActiveTab('shop')} style={{ marginTop: '15px' }}>
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  <div style={styles.ordersList}>
                    {orders.map(order => (
                      <div key={order.id} className="glass-panel" style={styles.orderCard}>
                        <div style={styles.orderHeader}>
                          <div>
                            <span style={styles.orderMutedLabel}>Order ID</span>
                            <h4 style={{ fontWeight: 700, fontSize: '15px' }}>#{order.id}</h4>
                          </div>
                          <div>
                            <span style={styles.orderMutedLabel}>Date Placed</span>
                            <p style={{ fontSize: '13px', fontWeight: 500 }}>{new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <span style={styles.orderMutedLabel}>Ship To</span>
                            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }} title={order.shippingAddress}>{order.shippingAddress}</p>
                          </div>
                          <div>
                            <span style={styles.orderMutedLabel}>Total Payment</span>
                            <p style={styles.orderTotal}>${order.totalAmount.toFixed(2)}</p>
                          </div>
                          <div>
                            <span style={styles.orderMutedLabel}>Status</span>
                            <span 
                              style={{
                                ...styles.statusBadge,
                                backgroundColor: 
                                  order.status === 'PAID' ? 'rgba(16, 185, 129, 0.12)' :
                                  order.status === 'SHIPPED' ? 'rgba(99, 102, 241, 0.12)' :
                                  order.status === 'DELIVERED' ? 'rgba(139, 92, 246, 0.12)' :
                                  'rgba(244, 63, 94, 0.12)',
                                color:
                                  order.status === 'PAID' ? 'var(--accent-emerald)' :
                                  order.status === 'SHIPPED' ? 'var(--accent-primary)' :
                                  order.status === 'DELIVERED' ? 'var(--accent-secondary)' :
                                  'var(--accent-rose)'
                              }}
                            >
                              {order.status}
                            </span>
                          </div>
                        </div>

                        {/* LINE ITEMS */}
                        <div style={styles.orderItems}>
                          {order.items?.map(item => (
                            <div key={item.id} style={styles.orderItemRow}>
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontWeight: 600, fontSize: '14px' }}>{item.productName}</span>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Code: {item.productId}</span>
                              </div>
                              <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                                ${item.price.toFixed(2)} x {item.quantity}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* TRACKING TIMELINE BAR */}
                        <div style={styles.timelineContainer}>
                          <div style={styles.timelineStep}>
                            <div style={styles.timelineBulletActive}><CheckCircle size={16} /></div>
                            <span style={{ fontWeight: 600 }}>Placed</span>
                          </div>
                          <div style={{ ...styles.timelineBar, background: 'var(--accent-emerald)' }}></div>
                          
                          <div style={styles.timelineStep}>
                            <div 
                              style={['PAID', 'SHIPPED', 'DELIVERED'].includes(order.status) ? styles.timelineBulletActive : styles.timelineBulletInactive}
                            >
                              {['PAID', 'SHIPPED', 'DELIVERED'].includes(order.status) ? <CheckCircle size={16} /> : <Clock size={16} />}
                            </div>
                            <span style={{ fontWeight: ['PAID', 'SHIPPED', 'DELIVERED'].includes(order.status) ? 600 : 400 }}>Paid</span>
                          </div>
                          <div 
                            style={{ 
                              ...styles.timelineBar, 
                              background: ['SHIPPED', 'DELIVERED'].includes(order.status) ? 'var(--accent-emerald)' : 'var(--border-glass)' 
                            }}
                          ></div>
                          
                          <div style={styles.timelineStep}>
                            <div 
                              style={['SHIPPED', 'DELIVERED'].includes(order.status) ? styles.timelineBulletActive : styles.timelineBulletInactive}
                            >
                              {['SHIPPED', 'DELIVERED'].includes(order.status) ? <Truck size={16} /> : <Clock size={16} />}
                            </div>
                            <span style={{ fontWeight: ['SHIPPED', 'DELIVERED'].includes(order.status) ? 600 : 400 }}>Shipped</span>
                          </div>
                          <div 
                            style={{ 
                              ...styles.timelineBar, 
                              background: order.status === 'DELIVERED' ? 'var(--accent-emerald)' : 'var(--border-glass)' 
                            }}
                          ></div>
                          
                          <div style={styles.timelineStep}>
                            <div 
                              style={order.status === 'DELIVERED' ? styles.timelineBulletActive : styles.timelineBulletInactive}
                            >
                              {order.status === 'DELIVERED' ? <CheckCircle size={16} /> : <Clock size={16} />}
                            </div>
                            <span style={{ fontWeight: order.status === 'DELIVERED' ? 600 : 400 }}>Delivered</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ADMIN CATALOG PORTAL */}
            {activeTab === 'admin' && user?.role === 'ROLE_ADMIN' && (
              <div style={styles.adminLayout}>
                {/* SAVE PRODUCT FORM */}
                <div className="glass-panel animate-fade-in" style={styles.adminFormBox}>
                  <h3 style={{ fontSize: '18px', fontWeight: 700, borderBottom: '1px solid var(--border-glass)', paddingBottom: '10px', marginBottom: '15px' }}>
                    {editingProdId ? 'Edit Catalogue Item' : 'Add New Catalogue Item'}
                  </h3>
                  <form onSubmit={handleAdminSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div style={styles.formGroup}>
                      <label style={styles.inputLabel}>Product Title</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        placeholder="e.g. Ultra Gaming Monitor"
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        required
                      />
                    </div>
                    <div style={styles.formGroup}>
                      <label style={styles.inputLabel}>Description Details</label>
                      <textarea 
                        className="input-field" 
                        style={{ height: '70px', resize: 'none' }}
                        placeholder="Provide specifications and highlights..."
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        required
                      ></textarea>
                    </div>
                    <div style={styles.adminFormRow}>
                      <div style={styles.formGroup}>
                        <label style={styles.inputLabel}>Price ($)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          className="input-field" 
                          placeholder="29.99"
                          value={prodPrice}
                          onChange={(e) => setProdPrice(e.target.value)}
                          required
                        />
                      </div>
                      <div style={styles.formGroup}>
                        <label style={styles.inputLabel}>Stock Quantity</label>
                        <input 
                          type="number" 
                          className="input-field" 
                          placeholder="25"
                          value={prodStock}
                          onChange={(e) => setProdStock(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div style={styles.adminFormRow}>
                      <div style={styles.formGroup}>
                        <label style={styles.inputLabel}>Category</label>
                        <select 
                          className="input-field" 
                          style={{ background: '#121124' }}
                          value={prodCategory}
                          onChange={(e) => setProdCategory(e.target.value)}
                        >
                          <option value="Electronics">Electronics</option>
                          <option value="Clothing">Clothing</option>
                          <option value="Home">Home</option>
                          <option value="Books">Books</option>
                        </select>
                      </div>
                      <div style={styles.formGroup}>
                        <label style={styles.inputLabel}>Rating Score</label>
                        <input 
                          type="number" 
                          step="0.1" 
                          max="5.0"
                          className="input-field" 
                          value={prodRating}
                          onChange={(e) => setProdRating(e.target.value)}
                        />
                      </div>
                    </div>
                    <div style={styles.formGroup}>
                      <label style={styles.inputLabel}>Display Image URL</label>
                      <input 
                        type="text" 
                        placeholder="https://images.unsplash.com/..."
                        className="input-field" 
                        value={prodImageUrl}
                        onChange={(e) => setProdImageUrl(e.target.value)}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                      {editingProdId && (
                        <button 
                          type="button" 
                          className="btn-secondary" 
                          style={{ flex: 1 }}
                          onClick={() => {
                            setEditingProdId(null);
                            setProdName('');
                            setProdDesc('');
                            setProdPrice('');
                            setProdStock('');
                            setProdImageUrl('');
                          }}
                        >
                          Cancel
                        </button>
                      )}
                      <button type="submit" className="btn-primary" style={{ flex: 2, justifyContent: 'center' }}>
                        {editingProdId ? 'Save Changes' : 'Publish Product'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* EDIT/DELETE ITEMS AND ORDERS MANAGERS */}
                <div style={styles.adminTablesColumn}>
                  {/* ADMIN PRODUCTS TABLE */}
                  <div className="glass-panel" style={styles.adminTableBox}>
                    <h4 style={{ marginBottom: '12px', fontSize: '16px', fontWeight: 700 }}>Manage Catalog ({products.length} items)</h4>
                    <div style={styles.adminTableWrapper}>
                      <table>
                        <thead>
                          <tr>
                            <th>Image</th>
                            <th>Product Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.map(p => (
                            <tr key={p.id}>
                              <td><img src={p.imageUrl} alt={p.name} style={{ width: '35px', height: '35px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--border-glass)' }} /></td>
                              <td><strong style={{ fontSize: '14px', color: 'white' }}>{p.name}</strong></td>
                              <td><span style={styles.categoryBadge}>{p.category}</span></td>
                              <td style={{ fontWeight: 600 }}>${p.price.toFixed(2)}</td>
                              <td>{p.stock}</td>
                              <td>
                                <button 
                                  className="btn-secondary" 
                                  style={{ padding: '6px 12px', fontSize: '12px', marginRight: '6px' }}
                                  onClick={() => {
                                    setEditingProdId(p.id);
                                    setProdName(p.name);
                                    setProdDesc(p.description);
                                    setProdPrice(p.price);
                                    setProdCategory(p.category);
                                    setProdImageUrl(p.imageUrl);
                                    setProdStock(p.stock);
                                    setProdRating(p.rating);
                                  }}
                                >
                                  Edit
                                </button>
                                <button 
                                  className="btn-secondary" 
                                  style={{ padding: '6px 12px', fontSize: '12px', color: 'var(--accent-rose)', borderColor: 'rgba(244, 63, 94, 0.2)' }}
                                  onClick={() => handleAdminDelete(p.id)}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* ADMIN ORDER LOGS */}
                  <div className="glass-panel" style={styles.adminTableBox}>
                    <h4 style={{ marginBottom: '12px', fontSize: '16px', fontWeight: 700 }}>Process Customer Orders ({orders.length} total)</h4>
                    <div style={styles.adminTableWrapper}>
                      <table>
                        <thead>
                          <tr>
                            <th>Order ID</th>
                            <th>User ID</th>
                            <th>Total Amount</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.map(o => (
                            <tr key={o.id}>
                              <td><strong>#{o.id}</strong></td>
                              <td>User #{o.userId}</td>
                              <td style={{ fontWeight: 600 }}>${o.totalAmount.toFixed(2)}</td>
                              <td>
                                <span 
                                  style={{
                                    ...styles.statusBadge,
                                    fontSize: '11px',
                                    padding: '2px 8px'
                                  }}
                                >
                                  {o.status}
                                </span>
                              </td>
                              <td>
                                {['PENDING', 'PAID', 'SHIPPED'].includes(o.status) && (
                                  <button 
                                    className="btn-primary" 
                                    style={{ padding: '6px 12px', fontSize: '11px' }}
                                    onClick={() => handleAdminUpdateStatus(o.id, o.status)}
                                  >
                                    {o.status === 'PENDING' ? 'Confirm Payment' :
                                     o.status === 'PAID' ? 'Ship Package' : 'Mark Delivered'}
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PRIME VIDEO STREAMING HUB */}
            {activeTab === 'video' && (
              <div className="animate-fade-in" style={{ padding: '20px 0' }}>
                <div style={{
                  background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #311b92 100%)',
                  borderRadius: '20px',
                  padding: '40px',
                  color: 'white',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  marginBottom: '30px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '30px',
                  flexWrap: 'wrap'
                }}>
                  <div style={{ flex: '1 1 500px' }}>
                    <span style={{ background: 'rgba(99, 102, 241, 0.2)', color: '#818cf8', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>🎬 Featured Original</span>
                    <h1 style={{ fontSize: '36px', fontWeight: 800, margin: '15px 0', lineHeight: 1.2 }}>CyberPulse: The Quantum Frontier</h1>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '15px', lineHeight: 1.6, maxWidth: '600px', marginBottom: '25px' }}>
                      In a futuristic metropolis powered by zero-point energy, a group of rogue network architects discover a simulation glitch that alters real-world gravity.
                    </p>
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                      <button 
                        className="btn-primary" 
                        style={{ padding: '14px 28px', fontSize: '15px' }}
                        onClick={() => setActiveTrailerModal({ title: 'CyberPulse: The Quantum Frontier', duration: '2h 14m', rating: '4.9 ⭐', genre: 'Sci-Fi Action', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' })}
                      >
                        <Sparkles size={18} />
                        <span>Watch Stream (Ultra HD 4K)</span>
                      </button>
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '14px 28px', fontSize: '15px' }}
                        onClick={() => setActiveTrailerModal({ title: 'CyberPulse Official Trailer', duration: '2m 30s', rating: '4.9 ⭐', genre: 'Sci-Fi Trailer', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' })}
                      >
                        <span>Play Trailer</span>
                      </button>
                    </div>
                  </div>
                  <div style={{ flex: '1 1 300px', borderRadius: '15px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.15)', boxShadow: '0 15px 30px rgba(0,0,0,0.5)' }}>
                    <img src="https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=600" alt="CyberPulse" style={{ width: '100%', height: '240px', objectFit: 'cover', display: 'block' }} />
                  </div>
                </div>

                <h3 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '20px', color: 'white' }}>Trending Movies & Original Shows</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
                  {[
                    { title: 'Neo-Tokyo 2099', genre: 'Sci-Fi / Anime', rating: '4.8', img: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=400', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
                    { title: 'The Last Symphony', genre: 'Drama / Music', rating: '4.9', img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=400', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4' },
                    { title: 'Deep Space Odyssey', genre: 'Adventure', rating: '4.7', img: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=400', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' },
                    { title: 'Codebreakers', genre: 'Documentary', rating: '4.9', img: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=400', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' }
                  ].map((m, idx) => (
                    <div key={idx} className="glass-panel" style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border-glass)', cursor: 'pointer' }} onClick={() => setActiveTrailerModal(m)}>
                      <img src={m.img} alt={m.title} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
                      <div style={{ padding: '15px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '11px', color: 'var(--accent-primary)', fontWeight: 700 }}>{m.genre}</span>
                          <span style={{ fontSize: '12px', color: 'var(--accent-gold)', fontWeight: 600 }}>⭐ {m.rating}</span>
                        </div>
                        <h4 style={{ fontSize: '16px', fontWeight: 700, margin: '8px 0 4px 0', color: 'white' }}>{m.title}</h4>
                        <button className="btn-secondary" style={{ width: '100%', marginTop: '10px', padding: '8px', fontSize: '12px', justifyContent: 'center' }}>Watch Stream</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MUSIC STREAMING HUB */}
            {activeTab === 'music' && (
              <div className="animate-fade-in" style={{ padding: '20px 0' }}>
                <div className="glass-panel" style={{ padding: '30px', borderRadius: '20px', background: 'linear-gradient(135deg, rgba(30, 27, 75, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)', marginBottom: '30px', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '25px', flexWrap: 'wrap' }}>
                    <img src={musicPlayingTrack.cover} alt={musicPlayingTrack.title} style={{ width: '120px', height: '120px', borderRadius: '16px', objectFit: 'cover', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }} />
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: '12px', color: 'var(--accent-secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>🎧 Now Playing Station</span>
                      <h2 style={{ fontSize: '28px', fontWeight: 800, margin: '5px 0', color: 'white' }}>{musicPlayingTrack.title}</h2>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>{musicPlayingTrack.artist} • <span style={{ color: 'var(--accent-gold)' }}>{musicPlayingTrack.album}</span></p>
                      
                      <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button 
                          className="btn-primary" 
                          style={{ borderRadius: '50%', width: '48px', height: '48px', padding: 0, justifyContent: 'center' }}
                          onClick={() => setMusicPlayingTrack(prev => ({ ...prev, isPlaying: !prev.isPlaying }))}
                        >
                          {musicPlayingTrack.isPlaying ? '⏸' : '▶'}
                        </button>
                        <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden', position: 'relative' }}>
                          <div style={{ width: musicPlayingTrack.isPlaying ? '65%' : '30%', height: '100%', background: 'var(--accent-primary)', transition: 'width 0.5s ease' }}></div>
                        </div>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>3:45</span>
                      </div>
                    </div>
                  </div>
                </div>

                <h3 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '20px', color: 'white' }}>Featured Playlists & Audio Tracks</h3>
                <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px' }}>
                  {[
                    { title: 'Aetherwave Cyberbeats', artist: 'Antigravity Studio', album: 'Neon Horizon', duration: '3:45', cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=300' },
                    { title: 'Midnight Chill Lofi', artist: 'Lo-Fi Collective', album: 'Study Vibes', duration: '2:50', cover: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&q=80&w=300' },
                    { title: 'Holographic Symphony', artist: 'Quantum Philharmonic', album: 'Classics 2099', duration: '4:12', cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=300' },
                    { title: 'Synthwave Velocity', artist: 'Retro Future', album: 'Drive Time', duration: '3:18', cover: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=300' }
                  ].map((track, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '10px', marginBottom: '8px', background: musicPlayingTrack.title === track.title ? 'rgba(99, 102, 241, 0.15)' : 'transparent', cursor: 'pointer' }} onClick={() => setMusicPlayingTrack({ ...track, isPlaying: true })}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <span style={{ width: '20px', fontSize: '14px', fontWeight: 700, color: 'var(--text-muted)' }}>{i + 1}</span>
                        <img src={track.cover} alt={track.title} style={{ width: '45px', height: '45px', borderRadius: '8px', objectFit: 'cover' }} />
                        <div>
                          <h4 style={{ fontSize: '15px', fontWeight: 600, color: 'white', margin: 0 }}>{track.title}</h4>
                          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{track.artist}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{track.duration}</span>
                        <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }}>{musicPlayingTrack.title === track.title && musicPlayingTrack.isPlaying ? 'Playing...' : 'Play'}</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* GIFT CARDS & RECHARGES PORTAL */}
            {activeTab === 'giftcards' && (
              <div className="animate-fade-in" style={{ padding: '20px 0' }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                  <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>Gift Cards & Instant Recharges</h1>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginTop: '8px' }}>Send digital store credits instantly or top up mobile balances worldwide.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '30px' }}>
                  <div className="glass-panel" style={{ padding: '30px', borderRadius: '20px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>🎁 Digital E-Gift Card</h3>
                    
                    {giftCardSuccess ? (
                      <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                        <CheckCircle size={50} color="var(--accent-emerald)" style={{ margin: '0 auto 15px auto' }} />
                        <h4 style={{ fontSize: '18px', color: 'white' }}>Gift Card Sent Successfully!</h4>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px' }}>Claim code delivered to recipient email.</p>
                        <button className="btn-primary" style={{ marginTop: '20px' }} onClick={() => setGiftCardSuccess(false)}>Send Another Card</button>
                      </div>
                    ) : (
                      <form onSubmit={(e) => { e.preventDefault(); setGiftCardSuccess(true); }}>
                        <label style={styles.inputLabel}>Select Card Amount</label>
                        <div style={{ display: 'flex', gap: '10px', margin: '10px 0 20px 0', flexWrap: 'wrap' }}>
                          {[25, 50, 100, 200].map(amt => (
                            <button 
                              key={amt} 
                              type="button"
                              className={giftCardConfig.amount === amt ? "btn-primary" : "btn-secondary"}
                              onClick={() => setGiftCardConfig(prev => ({ ...prev, amount: amt }))}
                              style={{ flex: 1, padding: '10px', justifyContent: 'center', minWidth: '70px' }}
                            >
                              ${amt}
                            </button>
                          ))}
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                          <label style={styles.inputLabel}>Recipient Email Address</label>
                          <input type="email" className="input-field" placeholder="friend@example.com" required value={giftCardConfig.email} onChange={(e) => setGiftCardConfig(prev => ({ ...prev, email: e.target.value }))} style={{ marginTop: '5px' }} />
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                          <label style={styles.inputLabel}>Personal Message (Optional)</label>
                          <textarea className="input-field" placeholder="Happy Birthday! Enjoy your shopping spree." value={giftCardConfig.message} onChange={(e) => setGiftCardConfig(prev => ({ ...prev, message: e.target.value }))} style={{ height: '70px', marginTop: '5px' }}></textarea>
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }}>Purchase Gift Card (${giftCardConfig.amount})</button>
                      </form>
                    )}
                  </div>

                  <div className="glass-panel" style={{ padding: '30px', borderRadius: '20px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>📱 Instant Mobile Recharge</h3>
                    
                    {rechargeSuccess ? (
                      <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                        <CheckCircle size={50} color="var(--accent-emerald)" style={{ margin: '0 auto 15px auto' }} />
                        <h4 style={{ fontSize: '18px', color: 'white' }}>Recharge Successful!</h4>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px' }}>Plan credited to mobile number.</p>
                        <button className="btn-primary" style={{ marginTop: '20px' }} onClick={() => setRechargeSuccess(false)}>New Recharge</button>
                      </div>
                    ) : (
                      <form onSubmit={(e) => { e.preventDefault(); setRechargeSuccess(true); }}>
                        <div style={{ marginBottom: '15px' }}>
                          <label style={styles.inputLabel}>Mobile Phone Number</label>
                          <input type="text" className="input-field" placeholder="+1 (555) 019-2834" required value={rechargeConfig.mobile} onChange={(e) => setRechargeConfig(prev => ({ ...prev, mobile: e.target.value }))} style={{ marginTop: '5px' }} />
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                          <label style={styles.inputLabel}>Network Carrier</label>
                          <select className="input-field" value={rechargeConfig.carrier} onChange={(e) => setRechargeConfig(prev => ({ ...prev, carrier: e.target.value }))} style={{ marginTop: '5px' }}>
                            <option value="Verizon 5G">Verizon 5G</option>
                            <option value="AT&T Mobility">AT&T Mobility</option>
                            <option value="T-Mobile Ultra">T-Mobile Ultra</option>
                            <option value="Global Roaming">Global Roaming</option>
                          </select>
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                          <label style={styles.inputLabel}>Select Top-up Plan</label>
                          <select className="input-field" value={rechargeConfig.plan} onChange={(e) => setRechargeConfig(prev => ({ ...prev, plan: e.target.value }))} style={{ marginTop: '5px' }}>
                            <option value="$10 Data Boost ($10)">$10 Data Boost (5GB High-Speed)</option>
                            <option value="$25 Unlimited Talk/Text ($25)">$25 Unlimited Talk/Text + 15GB Data</option>
                            <option value="$50 Ultra 5G Plan ($50)">$50 Ultra 5G Unlimited Everything</option>
                          </select>
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }}>Proceed to Top-Up</button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* INNOVATIONS LAUNCHPAD */}
            {activeTab === 'launchpad' && (
              <div className="animate-fade-in" style={{ padding: '20px 0' }}>
                <div style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #1e1b4b 100%)', borderRadius: '20px', padding: '35px', color: 'white', marginBottom: '30px' }}>
                  <span style={{ background: 'rgba(245, 158, 11, 0.2)', color: 'var(--accent-gold)', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 700 }}>🚀 STARTUP LAUNCHPAD</span>
                  <h1 style={{ fontSize: '32px', fontWeight: 800, marginTop: '10px' }}>Innovations Launchpad</h1>
                  <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '15px', maxWidth: '650px', marginTop: '8px' }}>Empowering groundbreaking creators and hardware startups. Support futuristic technology before it hits mass market retail.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px' }}>
                  {[
                    { title: 'NeuralGlass AR Specs', team: 'AugmentTech Labs', funded: '92%', raised: '$460,000', goal: '$500,000', desc: 'Ultra-lightweight augmented reality smart glasses with neural gesture control.', img: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=400' },
                    { title: 'SolarCore Foldable Power', team: 'EcoPower Inc', funded: '140%', raised: '$280,000', goal: '$200,000', desc: 'Backpack-portable 200W solar panel array charging laptops in 45 minutes.', img: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&q=80&w=400' },
                    { title: 'BioGrip Kinetic Watch', team: 'PulseDynamics', funded: '78%', raised: '$156,000', goal: '$200,000', desc: 'Smartwatch harvesting kinetic wrist movement for battery-free biometric tracking.', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400' }
                  ].map((proj, idx) => (
                    <div key={idx} className="glass-panel" style={{ borderRadius: '16px', overflow: 'hidden', padding: '20px' }}>
                      <img src={proj.img} alt={proj.title} style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '12px', marginBottom: '15px' }} />
                      <span style={{ fontSize: '12px', color: 'var(--accent-primary)', fontWeight: 700 }}>{proj.team}</span>
                      <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', margin: '6px 0' }}>{proj.title}</h3>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5', height: '40px', overflow: 'hidden' }}>{proj.desc}</p>
                      
                      <div style={{ margin: '15px 0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>{proj.funded} Funded</span>
                          <span style={{ color: 'var(--text-muted)' }}>{proj.raised} / {proj.goal}</span>
                        </div>
                        <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ width: proj.funded, height: '100%', background: 'var(--accent-emerald)' }}></div>
                        </div>
                      </div>
                      
                      <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => alert(`Thank you for backing ${proj.title}! Pre-order confirmation saved.`)}>Back This Innovation</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ENTERPRISE B2B WHOLESALE PORTAL */}
            {activeTab === 'b2b' && (
              <div className="animate-fade-in" style={{ padding: '20px 0' }}>
                <div className="glass-panel" style={{ padding: '35px', borderRadius: '20px', marginBottom: '30px', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}>
                  <span style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 700 }}>🏢 ENTERPRISE & WHOLESALE</span>
                  <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', marginTop: '10px' }}>Enterprise B2B Procurement Portal</h1>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginTop: '8px' }}>Unlock tier-volume pricing, tax exemption invoicing, and dedicated procurement account management.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '30px' }}>
                  <div className="glass-panel" style={{ padding: '30px', borderRadius: '20px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '20px' }}>📊 Wholesale Discount Calculator</h3>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={styles.inputLabel}>Select Product Vertical</label>
                      <select className="input-field" value={b2bConfig.category} onChange={(e) => setB2BConfig(prev => ({ ...prev, category: e.target.value }))} style={{ marginTop: '5px' }}>
                        <option value="Electronics">Workstation Laptops & Hardware</option>
                        <option value="Clothing">Corporate Uniforms & Apparel</option>
                        <option value="Home">Office Smart Furniture & Lighting</option>
                      </select>
                    </div>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={styles.inputLabel}>Order Quantity: <strong>{b2bConfig.quantity} units</strong></label>
                      <input type="range" min="50" max="1000" step="50" value={b2bConfig.quantity} onChange={(e) => setB2BConfig(prev => ({ ...prev, quantity: parseInt(e.target.value) }))} style={{ width: '100%', marginTop: '10px' }} />
                    </div>
                    <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Estimated Tier Discount:</span>
                        <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>{b2bConfig.quantity >= 500 ? '35% OFF' : b2bConfig.quantity >= 200 ? '25% OFF' : '15% OFF'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 800, color: 'white' }}>
                        <span>Estimated Bulk Quote:</span>
                        <span>${(b2bConfig.quantity * (b2bConfig.category === 'Electronics' ? 1200 : 40) * (b2bConfig.quantity >= 500 ? 0.65 : b2bConfig.quantity >= 200 ? 0.75 : 0.85)).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="glass-panel" style={{ padding: '30px', borderRadius: '20px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '20px' }}>📄 Request Official RFQ Quote</h3>
                    {b2bQuoteSubmitted ? (
                      <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                        <CheckCircle size={50} color="var(--accent-emerald)" style={{ margin: '0 auto 15px auto' }} />
                        <h4 style={{ fontSize: '18px', color: 'white' }}>RFQ Request Submitted!</h4>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px' }}>An account manager will email your formal invoice quote within 2 hours.</p>
                        <button className="btn-primary" style={{ marginTop: '20px' }} onClick={() => setB2BQuoteSubmitted(false)}>New Quote Request</button>
                      </div>
                    ) : (
                      <form onSubmit={(e) => { e.preventDefault(); setB2BQuoteSubmitted(true); }}>
                        <div style={{ marginBottom: '15px' }}>
                          <label style={styles.inputLabel}>Company / Organization Name</label>
                          <input type="text" className="input-field" placeholder="Acme Enterprise Corp" required value={b2bConfig.company} onChange={(e) => setB2BConfig(prev => ({ ...prev, company: e.target.value }))} style={{ marginTop: '5px' }} />
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                          <label style={styles.inputLabel}>Tax ID / VAT Registration Number</label>
                          <input type="text" className="input-field" placeholder="TAX-99812401" value={b2bConfig.taxId} onChange={(e) => setB2BConfig(prev => ({ ...prev, taxId: e.target.value }))} style={{ marginTop: '5px' }} />
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }}>Submit Request for B2B Invoice Quote</button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* CUSTOMER SERVICE & AI SUPPORT HUB */}
            {activeTab === 'customer_service' && (
              <div className="animate-fade-in" style={{ padding: '20px 0' }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                  <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>Customer Service & AI Help Center</h1>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginTop: '8px' }}>24/7 Virtual Assistant & Order Resolution Support</p>
                </div>

                <div style={{ maxWidth: '750px', margin: '0 auto' }} className="glass-panel">
                  <div style={{ padding: '20px', borderBottom: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-emerald)' }}></div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', margin: 0 }}>Antigravity Live Assistant</h3>
                  </div>

                  <div style={{ padding: '20px', height: '320px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {csMessages.map((msg, idx) => (
                      <div key={idx} style={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                        <div style={{
                          padding: '12px 18px',
                          borderRadius: '16px',
                          fontSize: '14px',
                          lineHeight: '1.5',
                          background: msg.sender === 'user' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.08)',
                          color: 'white',
                          borderBottomRightRadius: msg.sender === 'user' ? '4px' : '16px',
                          borderBottomLeftRadius: msg.sender === 'bot' ? '4px' : '16px'
                        }}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ padding: '10px 20px', display: 'flex', gap: '8px', overflowX: 'auto', borderTop: '1px solid var(--border-glass)' }}>
                    {['Where is my order?', 'How do I return an item?', 'Payment methods accepted'].map((chip, i) => (
                      <button 
                        key={i} 
                        className="btn-secondary" 
                        style={{ padding: '6px 12px', fontSize: '12px', whiteSpace: 'nowrap' }}
                        onClick={() => {
                          const userMsg = { sender: 'user', text: chip };
                          let botReplyText = 'Our orders typically deliver within 2-4 business days. You can track status in your Orders tab!';
                          if (chip.includes('return')) botReplyText = 'We offer 30-day hassle-free returns on all products! Simply generate a return label in your Orders page.';
                          if (chip.includes('Payment')) botReplyText = 'We accept Credit/Debit Cards, UPI, Net Banking, and Cash on Delivery (COD).';
                          setCsMessages(prev => [...prev, userMsg, { sender: 'bot', text: botReplyText }]);
                        }}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!csInput.trim()) return;
                      const userMsg = { sender: 'user', text: csInput };
                      const botMsg = { sender: 'bot', text: `Thank you for reaching out regarding "${csInput}". A support specialist has logged ticket #${Math.floor(100000 + Math.random() * 900000)} and will respond shortly.` };
                      setCsMessages(prev => [...prev, userMsg, botMsg]);
                      setCsInput('');
                    }}
                    style={{ padding: '15px 20px', display: 'flex', gap: '10px' }}
                  >
                    <input type="text" className="input-field" placeholder="Type your question or issue..." value={csInput} onChange={(e) => setCsInput(e.target.value)} style={{ flex: 1 }} />
                    <button type="submit" className="btn-primary">Send</button>
                  </form>
                </div>
              </div>
            )}

            {/* DEDICATED HUB VIEWS FOR ALL SIDE DRAWER CATEGORIES */}
            {['bestsellers', 'newreleases', 'smartaudio', 'smarttv', 'ereaders', 'audiobooks', 'mobiles', 'appliances', 'mens_fashion', 'womens_fashion'].includes(activeTab) && (
              <div className="animate-fade-in" style={{ padding: '20px 0' }}>
                <div style={{
                  background: 
                    activeTab === 'bestsellers' ? 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)' :
                    activeTab === 'newreleases' ? 'linear-gradient(135deg, #ea580c 0%, #dc2626 100%)' :
                    activeTab === 'smartaudio' ? 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)' :
                    activeTab === 'smarttv' ? 'linear-gradient(135deg, #0d9488 0%, #059669 100%)' :
                    activeTab === 'ereaders' || activeTab === 'audiobooks' ? 'linear-gradient(135deg, #d97706 0%, #b45309 100%)' :
                    activeTab === 'mobiles' || activeTab === 'appliances' ? 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)' :
                    'linear-gradient(135deg, #e11d48 0%, #9333ea 100%)',
                  borderRadius: '20px',
                  padding: '35px',
                  color: 'white',
                  marginBottom: '30px',
                  boxShadow: '0 15px 35px rgba(0,0,0,0.3)'
                }}>
                  <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, letterSpacing: '0.5px' }}>
                    {activeTab === 'bestsellers' ? '⭐ TOP RATED SELECTION' :
                     activeTab === 'newreleases' ? '🔥 FRESH ARRIVALS' :
                     activeTab === 'smartaudio' ? '🔊 AUDIO & SPEAKERS HUB' :
                     activeTab === 'smarttv' ? '📺 SMART HOME DISPLAYS' :
                     activeTab === 'ereaders' ? '📚 DIGITAL READING' :
                     activeTab === 'audiobooks' ? '🎧 AUDIBLE PLAYER HUB' :
                     activeTab === 'mobiles' ? '📱 MOBIL & COMPUTING' :
                     activeTab === 'appliances' ? '⚡ APPLIANCES & ELECTRONICS' : '✨ FASHION SHOWCASE'}
                  </span>
                  <h1 style={{ fontSize: '32px', fontWeight: 800, marginTop: '12px' }}>
                    {activeTab === 'bestsellers' ? 'Best Sellers Hub' :
                     activeTab === 'newreleases' ? 'New Releases & Innovations' :
                     activeTab === 'smartaudio' ? 'Smart Speakers & High-Fi Audio' :
                     activeTab === 'smarttv' ? 'Smart TV Devices & Streaming Media' :
                     activeTab === 'ereaders' ? 'E-Readers & Digital eBooks Portal' :
                     activeTab === 'audiobooks' ? 'Audible Audiobooks Library' :
                     activeTab === 'mobiles' ? 'Mobiles, Computers & Hardware' :
                     activeTab === 'appliances' ? 'TV, Home Appliances & Electronics' :
                     activeTab === 'mens_fashion' ? 'Men\'s Fashion Collection' : 'Women\'s Fashion Collection'}
                  </h1>
                  <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '15px', marginTop: '8px', maxWidth: '650px' }}>
                    Explore curated, high-performance products directly from verified brands with instant order dispatch guarantees.
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'white' }}>
                    Curated Products for You
                  </h3>
                  <button className="btn-secondary" onClick={() => setActiveTab('shop')} style={{ fontSize: '13px' }}>
                    Back to Full Shop Catalog
                  </button>
                </div>

                <div style={styles.productsGrid}>
                  {(() => {
                    let filtered = products;
                    if (activeTab === 'bestsellers') filtered = products.filter(p => p.rating >= 4.5);
                    else if (activeTab === 'newreleases') filtered = products.filter(p => p.stock >= 10);
                    else if (activeTab === 'smartaudio' || activeTab === 'smarttv') filtered = products.filter(p => p.category === 'Electronics');
                    else if (activeTab === 'ereaders' || activeTab === 'audiobooks') filtered = products.filter(p => p.category === 'Books');
                    else if (activeTab === 'mobiles' || activeTab === 'appliances') filtered = products.filter(p => p.category === 'Electronics');
                    else if (activeTab === 'mens_fashion' || activeTab === 'womens_fashion') filtered = products.filter(p => p.category === 'Clothing');

                    if (filtered.length === 0) filtered = products;

                    return filtered.map(prod => {
                      const inWishlist = wishlist.some(item => item.id === prod.id);
                      return (
                        <div 
                          key={prod.id} 
                          className="glass-card animate-fade-in" 
                          style={{ ...styles.productCard, cursor: 'pointer' }}
                          onClick={() => { 
                            setSelectedDetailProduct(prod); 
                            const vars = getProductVariations(prod);
                            setSelectedColor(vars.colors[0] || 'Default'); 
                            setSelectedSize(vars.sizes[0] || 'Standard'); 
                          }}
                        >
                          <div style={styles.cardImageContainer}>
                            <img src={prod.imageUrl} alt={prod.name} style={styles.productImage} />
                            {activeTab === 'bestsellers' && <span style={{ ...styles.soldOutBadge, background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>#1 Best Seller</span>}
                            {activeTab === 'newreleases' && <span style={{ ...styles.soldOutBadge, background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>NEW</span>}
                            <button 
                              style={{
                                ...styles.wishlistOverlayBtn,
                                background: inWishlist ? 'rgba(244, 63, 94, 0.2)' : 'rgba(15, 14, 32, 0.7)',
                                borderColor: inWishlist ? 'var(--accent-rose)' : 'var(--border-glass)'
                              }}
                              onClick={(e) => { e.stopPropagation(); toggleWishlist(prod); }}
                              title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                            >
                              <Heart size={16} style={{ fill: inWishlist ? 'var(--accent-rose)' : 'none', color: inWishlist ? 'var(--accent-rose)' : 'white' }} />
                            </button>
                          </div>
                          <div style={styles.productInfo}>
                            <div style={styles.productCategory}>{prod.category}</div>
                            <h3 style={styles.productTitle} title={prod.name}>{prod.name}</h3>
                            <p style={styles.productDesc} title={prod.description}>{prod.description}</p>
                            
                            <div style={styles.ratingRow}>
                              <div style={styles.stars}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star key={i} size={13} style={{ fill: i < Math.floor(prod.rating) ? 'var(--accent-gold)' : 'none', color: i < Math.floor(prod.rating) ? 'var(--accent-gold)' : 'var(--text-muted)', marginRight: '1px' }} />
                                ))}
                                <span style={{ fontSize: '12px', marginLeft: '5px', color: 'var(--text-secondary)', fontWeight: 600 }}>{prod.rating.toFixed(1)}</span>
                              </div>
                            </div>
                            
                            <div style={styles.productPriceRow}>
                              <span style={styles.productPrice}>${prod.price.toFixed(2)}</span>
                              <button 
                                className="btn-primary" 
                                style={styles.addToCartBtn}
                                onClick={(e) => { e.stopPropagation(); addToCart(prod); }}
                                disabled={prod.stock === 0}
                              >
                                <ShoppingCart size={15} />
                                <span>Add</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* REAL-TIME SLIDING CART DRAWER */}
      {isCartOpen && (
        <div style={styles.cartOverlay} onClick={() => setIsCartOpen(false)}>
          <div className="glass-panel animate-slide-in" style={styles.cartDrawer} onClick={(e) => e.stopPropagation()}>
            <div style={styles.cartDrawerHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShoppingCart size={22} color="var(--accent-secondary)" />
                <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Shopping Cart ({cartItemCount})</h3>
              </div>
              <button 
                style={styles.drawerCloseBtn}
                onClick={() => setIsCartOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {/* FREE SHIPPING PROGRESS METER (Myntra Style Gamified Checkout) */}
            {cartSubtotal > 0 && (
              <div style={styles.shippingMeterContainer}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px' }}>
                  {cartSubtotal >= FREE_SHIPPING_LIMIT ? (
                    <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>🎉 You qualify for FREE shipping!</span>
                  ) : (
                    <span>Add <strong style={{ color: 'white' }}>${remainingForFreeShipping.toFixed(2)}</strong> more for FREE Shipping</span>
                  )}
                  <span>Goal: ${FREE_SHIPPING_LIMIT}</span>
                </div>
                <div style={styles.shippingMeterTrack}>
                  <div 
                    style={{ 
                      ...styles.shippingMeterProgress, 
                      width: `${percentToFreeShipping}%`,
                      background: cartSubtotal >= FREE_SHIPPING_LIMIT ? 'var(--accent-emerald)' : 'var(--accent-gradient)' 
                    }}
                  ></div>
                </div>
              </div>
            )}

            <div style={styles.cartItemsList}>
              {cart?.items?.length === 0 || !cart ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '15px', padding: '40px 0' }}>
                  <div style={styles.emptyCartIconBg}>
                    <ShoppingCart size={40} color="var(--text-muted)" />
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Your shopping cart is currently empty.</p>
                  <button className="btn-primary" onClick={() => { setIsCartOpen(false); setActiveTab('shop'); }}>
                    Browse Best Sellers
                  </button>
                </div>
              ) : (
                cart.items.map(item => (
                  <div key={item.productId} className="glass-card animate-fade-in" style={styles.cartItemCard}>
                    <img src={item.imageUrl} alt={item.name} style={styles.cartItemImg} />
                    <div style={styles.cartItemInfo}>
                      <h4 style={styles.cartItemTitle}>{item.name}</h4>
                      <span style={styles.cartItemPrice}>${item.price.toFixed(2)}</span>
                      
                      <div style={styles.qtyContainer}>
                        <button className="btn-secondary" style={styles.qtyBtn} onClick={() => updateCartQty(item, -1)}>
                          <Minus size={11} />
                        </button>
                        <span style={{ fontSize: '13px', fontWeight: 700, minWidth: '18px', textAlign: 'center', color: 'white' }}>{item.quantity}</span>
                        <button className="btn-secondary" style={styles.qtyBtn} onClick={() => updateCartQty(item, 1)}>
                          <Plus size={11} />
                        </button>
                      </div>
                    </div>
                    <button style={styles.cartItemDeleteBtn} onClick={() => updateCartQty(item, -item.quantity)} title="Delete item">
                      <Trash2 size={15} color="var(--accent-rose)" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart?.items?.length > 0 && (
              <div style={styles.cartFooter}>
                <div style={styles.cartPricingBreakdown}>
                  <div style={styles.cartPricingRow}>
                    <span>Items Subtotal:</span>
                    <span>${cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div style={styles.cartPricingRow}>
                    <span>Estimated Shipping:</span>
                    <span style={{ color: shippingFee === 0 ? 'var(--accent-emerald)' : 'white' }}>
                      {shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div style={styles.cartPricingRow}>
                    <span>Estimated Tax (8%):</span>
                    <span>${estimatedTax.toFixed(2)}</span>
                  </div>
                  <div style={{ ...styles.cartPricingRow, borderTop: '1px solid var(--border-glass)', paddingTop: '10px', marginTop: '5px', fontSize: '17px', fontWeight: 800, color: 'white' }}>
                    <span>Order Total:</span>
                    <span>${cartGrandTotal.toFixed(2)}</span>
                  </div>
                </div>
                
                <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '15px', height: '48px' }} onClick={initiateCheckout}>
                  <span>Secure Checkout</span>
                  <ArrowRight size={17} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* WISHLIST SIDE DRAWER PANEL (Myntra Style) */}
      {isWishlistOpen && (
        <div style={styles.cartOverlay} onClick={() => setIsWishlistOpen(false)}>
          <div className="glass-panel animate-slide-in" style={styles.cartDrawer} onClick={(e) => e.stopPropagation()}>
            <div style={styles.cartDrawerHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Heart size={20} color="var(--accent-pink)" style={{ fill: 'var(--accent-pink)' }} />
                <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Your Wishlist ({wishlist.length})</h3>
              </div>
              <button 
                style={styles.drawerCloseBtn}
                onClick={() => setIsWishlistOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={styles.cartItemsList}>
              {wishlist.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '15px', padding: '40px 0' }}>
                  <div style={styles.emptyCartIconBg}>
                    <Heart size={36} color="var(--text-muted)" />
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'center' }}>No items saved to your wishlist yet.</p>
                  <button className="btn-secondary" onClick={() => { setIsWishlistOpen(false); setActiveTab('shop'); }}>
                    Continue Browsing
                  </button>
                </div>
              ) : (
                wishlist.map(prod => (
                  <div key={prod.id} className="glass-card animate-fade-in" style={styles.cartItemCard}>
                    <img src={prod.imageUrl} alt={prod.name} style={styles.cartItemImg} />
                    <div style={styles.cartItemInfo}>
                      <h4 style={styles.cartItemTitle}>{prod.name}</h4>
                      <span style={styles.cartItemPrice}>${prod.price.toFixed(2)}</span>
                      <button 
                        className="btn-primary" 
                        style={{ ...styles.recommendationAddBtn, padding: '4px 10px', fontSize: '11px', marginTop: '5px' }}
                        onClick={() => { addToCart(prod); toggleWishlist(prod); }}
                      >
                        Move to Cart
                      </button>
                    </div>
                    <button style={styles.cartItemDeleteBtn} onClick={() => toggleWishlist(prod)} title="Remove item">
                      <Trash2 size={15} color="var(--accent-rose)" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ALL MENU SIDE DRAWER */}
      {isAllMenuOpen && (
        <div style={styles.allOverlay} onClick={() => setIsAllMenuOpen(false)}>
          <div className="glass-panel animate-slide-in-left" style={styles.allDrawer} onClick={(e) => e.stopPropagation()}>
            <div style={styles.allDrawerHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <User size={20} color="white" />
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white' }}>Hello, {user?.username || 'Guest'}</h3>
              </div>
              <button 
                style={styles.drawerCloseBtn}
                onClick={() => setIsAllMenuOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {/* Drawer Sections */}
            <div style={styles.allDrawerSection}>
              <h4 style={styles.allDrawerSectionTitle}>Trending</h4>
              <button 
                style={styles.allDrawerItem} 
                onClick={() => {
                  setIsAllMenuOpen(false);
                  setActiveTab('bestsellers');
                }}
              >
                <span>Best Sellers</span>
                <ChevronRight size={14} />
              </button>
              <button 
                style={styles.allDrawerItem}
                onClick={() => {
                  setIsAllMenuOpen(false);
                  setActiveTab('newreleases');
                }}
              >
                <span>New Releases</span>
                <ChevronRight size={14} />
              </button>
            </div>

            <div style={styles.allDrawerSection}>
              <h4 style={styles.allDrawerSectionTitle}>Digital Content and Devices</h4>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('smartaudio'); }}>
                <span>Smart Speakers & Audio</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('smarttv'); }}>
                <span>Smart TV Devices</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('ereaders'); }}>
                <span>E-Readers & eBooks</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('audiobooks'); }}>
                <span>Audible Audiobooks</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('video'); }}>
                <span>Prime Video Streaming</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('music'); }}>
                <span>Music Streaming</span>
                <ChevronRight size={14} />
              </button>
            </div>

            <div style={styles.allDrawerSection}>
              <h4 style={styles.allDrawerSectionTitle}>Shop by Category</h4>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('mobiles'); }}>
                <span>Mobiles, Computers</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('appliances'); }}>
                <span>TV, Appliances, Electronics</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('mens_fashion'); }}>
                <span>Men's Fashion</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('womens_fashion'); }}>
                <span>Women's Fashion</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('shop'); setSelectedCategory('All'); setSearch(''); }}>
                <span>See all categories</span>
                <ChevronRight size={14} />
              </button>
            </div>

            <div style={styles.allDrawerSection}>
              <h4 style={styles.allDrawerSectionTitle}>Programs & Features</h4>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('giftcards'); }}>
                <span>Gift Cards & Mobile Recharges</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('launchpad'); }}>
                <span>Innovations Launchpad</span>
                <ChevronRight size={14} />
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('b2b'); }}>
                <span>Enterprise B2B</span>
                <ChevronRight size={14} />
              </button>
            </div>

            <div style={styles.allDrawerSection}>
              <h4 style={styles.allDrawerSectionTitle}>Help & Settings</h4>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('orders'); }}>
                <span>Your Account</span>
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); setActiveTab('customer_service'); }}>
                <span>Customer Service</span>
              </button>
              <button style={styles.allDrawerItem} onClick={() => { setIsAllMenuOpen(false); handleLogout(); }}>
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT DETAILS MODAL */}
      {selectedDetailProduct && (
        <div style={styles.modalOverlay} onClick={() => setSelectedDetailProduct(null)}>
          <div className="glass-panel animate-fade-in" style={styles.productModal} onClick={(e) => e.stopPropagation()}>
            <button 
              style={styles.modalCloseBtn}
              onClick={() => setSelectedDetailProduct(null)}
            >
              <X size={18} />
            </button>

            <div style={styles.modalContent}>
              <div style={styles.modalGrid}>
                {/* Left Column: Image, Gallery, Swatches */}
                <div style={styles.modalLeftCol}>
                  <div style={styles.mainImgContainer}>
                    <img 
                      src={selectedDetailProduct.imageUrl} 
                      alt={selectedDetailProduct.name} 
                      style={{ 
                        ...styles.detailMainImg,
                        filter: selectedDetailProduct.category === 'Clothing' ? (
                                  selectedColor === 'Green' ? 'hue-rotate(120deg)' :
                                  selectedColor === 'Blue' ? 'hue-rotate(240deg)' :
                                  selectedColor === 'White' ? 'grayscale(1) brightness(1.3)' :
                                  selectedColor === 'Black' ? 'brightness(0.3)' :
                                  selectedColor === 'Rose' ? 'hue-rotate(300deg)' : 'none'
                                ) : 'none'
                      }} 
                    />
                  </div>

                  {/* Color Variations (generic) */}
                  {(() => {
                    const vars = getProductVariations(selectedDetailProduct);
                    if (vars.colors.length <= 1) return null;
                    return (
                      <div style={styles.swatchContainer}>
                        <span style={styles.swatchTitle}>Colour: <strong style={{ color: 'white' }}>{selectedColor}</strong></span>
                        <div style={styles.swatchGrid}>
                          {vars.colors.map(color => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setSelectedColor(color)}
                              title={color}
                              style={{
                                ...(selectedColor === color ? styles.colorSwatchActive : styles.colorSwatch),
                                backgroundColor: colorMap[color] || '#6366f1'
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Size Variations (generic) */}
                  {(() => {
                    const vars = getProductVariations(selectedDetailProduct);
                    if (vars.sizes.length <= 1) return null;
                    return (
                      <div style={styles.swatchContainer}>
                        <span style={styles.swatchTitle}>Size: <strong style={{ color: 'white' }}>{selectedSize}</strong></span>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {vars.sizes.map(size => (
                            <button
                              key={size}
                              type="button"
                              style={selectedSize === size ? styles.sizeBtnActive : styles.sizeBtn}
                              onClick={() => setSelectedSize(size)}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Right Column: Title, Prices, Buttons, Details */}
                <div style={styles.modalRightCol}>
                  <div style={styles.productCategory}>{selectedDetailProduct.category}</div>
                  <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'white', lineHeight: '1.3' }}>{selectedDetailProduct.name}</h2>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={styles.stars}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          size={15} 
                          style={{ 
                            fill: i < Math.floor(selectedDetailProduct.rating) ? 'var(--accent-gold)' : 'none', 
                            color: i < Math.floor(selectedDetailProduct.rating) ? 'var(--accent-gold)' : 'var(--text-muted)'
                          }} 
                        />
                      ))}
                      <span style={{ fontSize: '13px', marginLeft: '5px', color: 'var(--text-secondary)', fontWeight: 600 }}>{selectedDetailProduct.rating.toFixed(1)}</span>
                    </div>
                    <span style={{ color: 'var(--text-muted)' }}>|</span>
                    <span style={{ fontSize: '13px', color: 'var(--accent-primary)', fontWeight: 500 }}>1,367 ratings</span>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border-glass)', borderBottom: '1px solid var(--border-glass)', padding: '15px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
                      <span style={{ fontSize: '28px', color: 'var(--accent-rose)', fontWeight: 300 }}>
                        {selectedDetailProduct.id === 'p9' ? '-88%' : '-20%'}
                      </span>
                      <span style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>
                        ${selectedDetailProduct.price.toFixed(2)}
                      </span>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      M.R.P.: <span style={{ textDecoration: 'line-through' }}>${(selectedDetailProduct.id === 'p9' ? 2499.00 : selectedDetailProduct.price * 1.25).toFixed(2)}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                      Inclusive of all taxes
                    </div>
                  </div>

                  <div>
                    <span style={{ 
                      fontSize: '14px', 
                      fontWeight: 700, 
                      color: selectedDetailProduct.stock === 0 ? 'var(--accent-rose)' :
                             selectedDetailProduct.stock < 5 ? 'var(--accent-gold)' : 'var(--accent-emerald)'
                    }}>
                      {selectedDetailProduct.stock === 0 ? 'Out of Stock' :
                       selectedDetailProduct.stock < 5 ? `Only ${selectedDetailProduct.stock} left in stock - order soon.` : 'In Stock'}
                    </span>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Ships from: <strong>AetherShop Express</strong>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      Sold by: <strong>{selectedDetailProduct.id === 'p9' ? 'BABA AND BABY' : 'Aether Brands'}</strong>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                    <button 
                      className="btn-primary" 
                      style={{ flex: 1, height: '45px', justifyContent: 'center', background: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)', color: 'black', border: 'none', fontWeight: 700 }}
                      onClick={() => { addToCart(selectedDetailProduct); setIsCartOpen(true); }}
                      disabled={selectedDetailProduct.stock === 0}
                    >
                      <ShoppingCart size={18} />
                      <span>Add to Cart</span>
                    </button>
                    <button 
                      className="btn-primary" 
                      style={{ flex: 1, height: '45px', justifyContent: 'center', fontWeight: 700 }}
                      onClick={() => { addToCart(selectedDetailProduct); setSelectedDetailProduct(null); initiateCheckout(); }}
                      disabled={selectedDetailProduct.stock === 0}
                    >
                      ⚡ Buy Now
                    </button>
                  </div>

                  {/* Accepted Payments Info Bar */}
                  <div style={{ marginTop: '10px' }}>
                    <span style={styles.swatchTitle}>Accepted Payment Options:</span>
                    <div style={styles.paymentBadgesRow}>
                      <span style={styles.paymentBadgeItem}>💳 Card</span>
                      <span style={styles.paymentBadgeItem}>📱 UPI</span>
                      <span style={styles.paymentBadgeItem}>🏦 Net Banking</span>
                      <span style={styles.paymentBadgeItem}>💵 COD</span>
                    </div>
                  </div>

                  {/* Highlights (Matches screenshots) */}
                  <div style={styles.swatchContainer}>
                    <span style={styles.swatchTitle}>Product details</span>
                    <div style={styles.highlightRow}>
                      <div><strong>Sleeve type:</strong> Long Sleeve</div>
                      <div><strong>Pattern:</strong> Floral, Solid</div>
                      <div><strong>Style:</strong> Classic</div>
                      <div><strong>Care:</strong> Do Not Bleach</div>
                    </div>
                  </div>

                  <div>
                    <span style={styles.swatchTitle}>About this item</span>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5', marginTop: '5px' }}>
                      {selectedDetailProduct.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Reviews Section */}
              <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '30px', marginTop: '10px' }}>
                <h3 style={styles.reviewSectionHeader}>Reviews and questions</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '40px', alignItems: 'start' }}>
                  {/* Left panel: stats & user photos */}
                  <div style={styles.reviewSummaryBox}>
                    <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'white' }}>Customer reviews</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ display: 'flex', color: 'var(--accent-gold)' }}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={18} style={{ fill: i < 4 ? 'var(--accent-gold)' : 'none' }} />
                        ))}
                      </div>
                      <span style={{ fontSize: '16px', fontWeight: 700, color: 'white' }}>4.1 out of 5</span>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>1,367 global ratings</span>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
                      <span style={styles.swatchTitle}>Customer photos and videos</span>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {/* Seed review photos & user-submitted photos */}
                        {(reviewsMap[selectedDetailProduct.id] || []).flatMap(r => r.photos || []).map((imgUrl, i) => (
                          <img 
                            key={i} 
                            src={imgUrl} 
                            alt="Customer upload" 
                            style={styles.reviewPhotoThumb} 
                            onClick={() => alert('Viewing full photo attachment')}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right panel: reviews list & writing form */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* Reviews list */}
                    <div>
                      <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'white', marginBottom: '15px' }}>Top reviews from buyers</h4>
                      
                      {(!reviewsMap[selectedDetailProduct.id] || reviewsMap[selectedDetailProduct.id].length === 0) ? (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>No reviews have been written for this product yet.</p>
                      ) : (
                        reviewsMap[selectedDetailProduct.id].map(rev => (
                          <div key={rev.id} className="glass-panel" style={styles.userReviewCard}>
                            <div style={styles.reviewHeader}>
                              <div style={styles.reviewerInfo}>
                                <div style={styles.reviewerAvatar}>{rev.username.charAt(0)}</div>
                                <span style={{ fontSize: '13px', fontWeight: 600, color: 'white' }}>{rev.username}</span>
                              </div>
                              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{rev.date}</span>
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ display: 'flex', color: 'var(--accent-gold)' }}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star key={i} size={13} style={{ fill: i < rev.rating ? 'var(--accent-gold)' : 'none', color: i < rev.rating ? 'var(--accent-gold)' : 'var(--text-muted)' }} />
                                ))}
                              </div>
                              <strong style={{ fontSize: '13px', color: 'white' }}>{rev.title}</strong>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
                              {rev.verified && <span style={styles.verifiedBadge}>✓ Verified Purchase</span>}
                              {rev.color && <span>Colour: {rev.color}</span>}
                              {rev.size && <span>Size: {rev.size}</span>}
                            </div>

                            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4', marginTop: '4px' }}>
                              {rev.content}
                            </p>

                            {rev.photos?.length > 0 && (
                              <div style={styles.reviewPhotosList}>
                                {rev.photos.map((photo, index) => (
                                  <img key={index} src={photo} alt="Attached" style={styles.reviewPhotoThumb} />
                                ))}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    {/* Write a Review form */}
                    {!token ? (
                      <div className="glass-panel animate-fade-in" style={{ ...styles.writeReviewBox, alignItems: 'center', textAlign: 'center', padding: '30px 20px', gap: '15px' }}>
                        <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'white' }}>Write a Customer Review</h4>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.4', maxWidth: '320px' }}>
                          Have you used this product? Share your thoughts, photos, and rating with other buyers!
                        </p>
                        <button className="btn-primary" onClick={() => setIsAuthModalOpen(true)}>
                          <User size={15} />
                          <span>Sign In to Write a Review</span>
                        </button>
                      </div>
                    ) : (
                      <div className="glass-panel" style={styles.writeReviewBox}>
                        <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'white' }}>Write a Customer Review</h4>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Select Star Rating:</span>
                            <div style={styles.starSelectRow}>
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star 
                                  key={i} 
                                  size={20} 
                                  style={{ 
                                    fill: i < newRating ? 'var(--accent-gold)' : 'none', 
                                    color: i < newRating ? 'var(--accent-gold)' : 'var(--text-muted)' 
                                  }} 
                                  onClick={() => setNewRating(i + 1)}
                                />
                              ))}
                            </div>
                          </div>

                          <div style={styles.formGroup}>
                            <label style={styles.inputLabel}>Review Title</label>
                            <input 
                              type="text" 
                              className="input-field" 
                              placeholder="Summarize your review in one key sentence" 
                              value={newTitle}
                              onChange={(e) => setNewTitle(e.target.value)}
                              style={{ marginTop: '5px' }}
                            />
                          </div>

                          <div style={styles.formGroup}>
                            <label style={styles.inputLabel}>Review Details</label>
                            <textarea 
                              className="input-field" 
                              style={{ height: '80px', resize: 'none', lineHeight: '1.4', marginTop: '5px' }}
                              placeholder="Write about the quality, comfort, fit, and styling..."
                              value={newBody}
                              onChange={(e) => setNewBody(e.target.value)}
                            ></textarea>
                          </div>

                          {/* Dynamic Image Upload */}
                          <div style={styles.formGroup}>
                            <label style={styles.inputLabel}>Upload Photos (Help other buyers see it in use)</label>
                            <label style={{ ...styles.fileUploadBtn, marginTop: '5px' }}>
                              <span>📷 Choose Photo File...</span>
                              <input 
                                type="file" 
                                accept="image/*" 
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                  const file = e.target.files[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = (loadEvt) => {
                                      setReviewPhoto(loadEvt.target.result);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </label>
                            {reviewPhoto && (
                              <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <img src={reviewPhoto} alt="Preview" style={{ width: '60px', height: '60px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--accent-primary)' }} />
                                <button className="btn-secondary" style={{ padding: '4px 10px', fontSize: '11px', color: 'var(--accent-rose)' }} onClick={() => setReviewPhoto('')}>Remove</button>
                              </div>
                            )}
                          </div>

                          {/* Live Review Preview Card (as requested) */}
                          <div style={styles.reviewPreviewBox}>
                            <span style={styles.inputLabel}>Live Review Preview</span>
                            <div style={{ ...styles.userReviewCard, marginTop: '8px', padding: '15px', border: '1px dashed var(--accent-primary)', borderRadius: '10px', background: 'rgba(255,255,255,0.01)', marginBottom: 0 }}>
                              <div style={styles.reviewHeader}>
                                <div style={styles.reviewerInfo}>
                                  <div style={styles.reviewerAvatar}>{(user?.username || 'G').charAt(0).toUpperCase()}</div>
                                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'white' }}>{user?.username || 'Guest'}</span>
                                </div>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                              </div>
                              
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
                                <div style={{ display: 'flex', color: 'var(--accent-gold)' }}>
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star key={i} size={13} style={{ fill: i < newRating ? 'var(--accent-gold)' : 'none', color: i < newRating ? 'var(--accent-gold)' : 'var(--text-muted)' }} />
                                  ))}
                                </div>
                                <strong style={{ fontSize: '13px', color: 'white' }}>{newTitle || 'Your Review Title'}</strong>
                              </div>

                              <div style={{ display: 'flex', gap: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
                                <span style={styles.verifiedBadge}>✓ Verified Purchase</span>
                                {selectedColor !== 'Default' && <span>Colour: {selectedColor}</span>}
                                {selectedSize !== 'Standard' && <span>Size: {selectedSize}</span>}
                              </div>

                              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4', marginTop: '6px' }}>
                                {newBody || 'Write your review details above to see preview here...'}
                              </p>

                              {reviewPhoto && (
                                <div style={styles.reviewPhotosList}>
                                  <img src={reviewPhoto} alt="Attached Preview" style={styles.reviewPhotoThumb} />
                                </div>
                              )}
                            </div>
                          </div>

                          <button 
                            type="button" 
                            className="btn-primary" 
                            style={{ alignSelf: 'flex-start', marginTop: '5px', padding: '10px 20px' }}
                            onClick={() => {
                              if (!newTitle.trim() || !newBody.trim()) {
                                alert('Please fill out the review title and details.');
                                return;
                              }
                              const isPurchased = orders.some(o => o.items?.some(i => i.productName === selectedDetailProduct.name));
                              const newReviewItem = {
                                id: Date.now().toString(),
                                username: user?.username || 'BuyerSandbox',
                                rating: newRating,
                                date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }),
                                title: newTitle,
                                content: newBody,
                                verified: isPurchased || confirm('Mark this as a verified buyer review?'),
                                color: selectedColor !== 'Default' ? selectedColor : '',
                                size: selectedSize !== 'Standard' ? selectedSize : '',
                                photos: reviewPhoto ? [reviewPhoto] : []
                              };
                              
                              setReviewsMap(prev => {
                                const currentReviews = prev[selectedDetailProduct.id] || [];
                                return {
                                  ...prev,
                                  [selectedDetailProduct.id]: [newReviewItem, ...currentReviews]
                                };
                              });
                              
                              setNewTitle('');
                              setNewBody('');
                              setNewRating(5);
                              setReviewPhoto('');
                              alert('Thank you! Your review has been published.');
                            }}
                          >
                            Submit Review
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GUEST AUTHENTICATION MODAL */}
      {isAuthModalOpen && (
        <div style={styles.modalOverlay} onClick={() => setIsAuthModalOpen(false)}>
          <div className="glass-panel animate-fade-in" style={styles.authModal} onClick={(e) => e.stopPropagation()}>
            <button 
              style={styles.modalCloseBtn}
              onClick={() => setIsAuthModalOpen(false)}
              title="Close Panel"
            >
              <X size={18} />
            </button>
            <div style={styles.authHeader}>
              <div style={styles.authLogoRing}>
                <ShoppingBag size={40} color="#a855f7" style={{ filter: 'drop-shadow(0 0 10px rgba(168,85,247,0.4))' }} />
              </div>
              <h2 style={{ fontSize: '28px', marginTop: '12px', fontWeight: 800, background: 'linear-gradient(to right, #ffffff, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                AetherShop
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
                Sign in to customize, shop, and review products
              </p>
            </div>
            
            <form onSubmit={handleAuth} style={styles.authForm}>
              <h3 style={{ marginBottom: '5px', textAlign: 'center', fontSize: '16px', fontWeight: 600 }}>
                {isRegister ? 'Create Your Account' : 'Welcome Back'}
              </h3>
              
              {authError && <div className="error-banner" style={styles.errorBanner}>{authError}</div>}
              
              <div style={styles.formGroup}>
                <label style={styles.inputLabel}>Username</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Enter username"
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)} 
                  required 
                />
              </div>

              {isRegister && (
                <>
                  <div style={styles.formGroup}>
                    <label style={styles.inputLabel}>Full Name (As on ID)</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="John Doe"
                      value={regFullName} 
                      onChange={(e) => setRegFullName(e.target.value)} 
                      required 
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.inputLabel}>Mobile Phone Number</label>
                    <input 
                      type="tel" 
                      className="input-field" 
                      placeholder="+91 98765 43210"
                      value={regPhone} 
                      onChange={(e) => setRegPhone(e.target.value)} 
                      required 
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.inputLabel}>Email Address</label>
                    <input 
                      type="email" 
                      className="input-field" 
                      placeholder="name@example.com"
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      required 
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.inputLabel}>Delivery Address (Flat / House / Street)</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="Flat 402, Royal Palms, Jubilee Hills"
                      value={regAddressLine} 
                      onChange={(e) => setRegAddressLine(e.target.value)} 
                      required 
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ ...styles.formGroup, flex: 1 }}>
                      <label style={styles.inputLabel}>City / Town</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        placeholder="Hyderabad"
                        value={regCity} 
                        onChange={(e) => setRegCity(e.target.value)} 
                        required 
                      />
                    </div>
                    <div style={{ ...styles.formGroup, flex: 1 }}>
                      <label style={styles.inputLabel}>State</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        placeholder="Telangana"
                        value={regState} 
                        onChange={(e) => setRegState(e.target.value)} 
                        required 
                      />
                    </div>
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.inputLabel}>Pincode / Zip</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="500033"
                      value={regPincode} 
                      onChange={(e) => setRegPincode(e.target.value)} 
                      required 
                    />
                  </div>
                </>
              )}

              <div style={styles.formGroup}>
                <label style={styles.inputLabel}>Password</label>
                <input 
                  type="password" 
                  className="input-field" 
                  placeholder="••••••••"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                />
              </div>

              {isRegister && (
                <div style={styles.formGroup}>
                  <label style={styles.inputLabel}>User Account Role</label>
                  <select 
                    className="input-field" 
                    style={{ background: '#121124', color: 'white' }}
                    value={role} 
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="CUSTOMER">Customer (Standard User)</option>
                    <option value="ADMIN">Admin (Catalog Manager)</option>
                  </select>
                </div>
              )}

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '10px', height: '45px' }}>
                {loading ? <div className="spinner"></div> : (isRegister ? 'Register Account' : 'Sign In')}
              </button>
            </form>

            <p style={styles.toggleAuthLink} onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </p>
          </div>
        </div>
      )}
      {/* REAL VIDEO STREAM PLAYER MODAL */}
      {activeTrailerModal && (
        <div style={styles.modalOverlay} onClick={() => setActiveTrailerModal(null)}>
          <div className="glass-panel animate-fade-in" style={{ width: '90%', maxWidth: '800px', borderRadius: '20px', padding: '30px', background: '#090d16', border: '1px solid var(--border-glass)', position: 'relative' }} onClick={(e) => e.stopPropagation()}>
            <button style={styles.modalCloseBtn} onClick={() => setActiveTrailerModal(null)}>
              <X size={18} />
            </button>
            <div style={{ textAlign: 'center' }}>
              <span style={{ background: 'rgba(99, 102, 241, 0.2)', color: 'var(--accent-primary)', padding: '4px 12px', borderRadius: '15px', fontSize: '11px', fontWeight: 700 }}>{activeTrailerModal.genre || 'Stream Original'}</span>
              <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'white', margin: '12px 0 6px 0' }}>{activeTrailerModal.title}</h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '15px' }}>Ultra HD 4K • Surround Sound 7.1 • {activeTrailerModal.rating || '4.9 ⭐'}</p>
              
              <div style={{ margin: '15px 0', borderRadius: '14px', overflow: 'hidden', background: '#000', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 15px 35px rgba(0,0,0,0.8)' }}>
                <video 
                  src={activeTrailerModal.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'} 
                  controls 
                  autoPlay 
                  style={{ width: '100%', maxHeight: '420px', display: 'block' }}
                />
              </div>
              <button className="btn-primary" style={{ margin: '10px auto 0 auto', padding: '10px 25px' }} onClick={() => setActiveTrailerModal(null)}>Close Theater Player</button>
            </div>
          </div>
        </div>
      )}

      {/* 3D SECURE / BANK OTP MODAL */}
      {showOtpModal && (
        <div style={styles.modalOverlay}>
          <div className="glass-panel animate-fade-in" style={{ width: '90%', maxWidth: '440px', borderRadius: '20px', padding: '30px', background: '#0f172a', border: '2px solid var(--accent-primary)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.2)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px auto', fontSize: '22px' }}>🔒</div>
              <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'white' }}>3D Secure Bank Verification</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '8px 0 20px 0' }}>Enter the 6-digit OTP sent to your registered mobile ending in <strong>****8920</strong></p>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Enter OTP (e.g. 123456)" 
                value={otpValue} 
                onChange={(e) => setOtpValue(e.target.value)}
                style={{ textAlign: 'center', fontSize: '18px', letterSpacing: '4px', padding: '12px' }}
              />
              <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowOtpModal(false)}>Cancel</button>
                <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleConfirmOtp} disabled={paymentLoading}>
                  {paymentLoading ? <div className="spinner"></div> : 'Authorize Payment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OFFICIAL TAX INVOICE MODAL */}
      {showInvoiceModal && (
        <div style={styles.modalOverlay} onClick={() => setShowInvoiceModal(null)}>
          <div className="glass-panel animate-fade-in" style={{ width: '90%', maxWidth: '650px', borderRadius: '20px', padding: '35px', background: '#ffffff', color: '#1e293b', border: '1px solid #cbd5e1', position: 'relative' }} onClick={(e) => e.stopPropagation()}>
            <button style={{ ...styles.modalCloseBtn, color: '#64748b' }} onClick={() => setShowInvoiceModal(null)}>
              <X size={18} />
            </button>
            <div style={{ borderBottom: '2px solid #e2e8f0', paddingBottom: '20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#4f46e5', margin: 0 }}>Antigravity E-Commerce Ltd</h2>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0 0' }}>Official Tax Invoice & Payment Receipt</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 700 }}>PAID & VERIFIED</span>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0 0' }}>Invoice #{showInvoiceModal.id}</p>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '20px', color: '#475569' }}>
              <div>
                <strong>Billed To:</strong><br />
                {user?.username || 'Customer'}<br />
                {showInvoiceModal.shippingAddress || 'Standard Express Address'}
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong>Date:</strong> {new Date().toLocaleDateString()}<br />
                <strong>Payment Method:</strong> Verified Bank Gateway
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                  <th style={{ padding: '10px' }}>Item Description</th>
                  <th style={{ padding: '10px', textAlign: 'center' }}>Qty</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Price</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {showInvoiceModal.items?.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px', fontWeight: 600 }}>{item.productName || item.name}</td>
                    <td style={{ padding: '10px', textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ padding: '10px', textAlign: 'right' }}>${item.price?.toFixed(2)}</td>
                    <td style={{ padding: '10px', textAlign: 'right' }}>${(item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid #e2e8f0', paddingTop: '15px' }}>
              <button className="btn-secondary" style={{ background: '#f1f5f9', color: '#334155', borderColor: '#cbd5e1' }} onClick={() => window.print()}>
                🖨️ Print / Download PDF
              </button>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '14px', color: '#64748b' }}>Total Paid Amount: </span>
                <span style={{ fontSize: '22px', fontWeight: 800, color: '#4f46e5' }}>${showInvoiceModal.totalAmount?.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Styling inline layout definitions
const styles = {
  authContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    padding: '20px',
  },
  authBox: {
    width: '100%',
    maxWidth: '430px',
    padding: '40px 30px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  authHeader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '30px',
  },
  authLogoRing: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'rgba(168, 85, 247, 0.1)',
    border: '1px solid rgba(168, 85, 247, 0.25)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  authForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    width: '100%'
  },
  inputLabel: {
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  toggleAuthLink: {
    textAlign: 'center',
    marginTop: '25px',
    fontSize: '13px',
    color: 'var(--accent-secondary)',
    cursor: 'pointer',
    textDecoration: 'none',
    fontWeight: 500,
    transition: 'var(--transition-smooth)'
  },
  errorBanner: {
    background: 'rgba(244, 63, 94, 0.12)',
    border: '1px solid rgba(244, 63, 94, 0.3)',
    color: 'var(--accent-rose)',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '13px',
    textAlign: 'center',
    fontWeight: 500
  },
  mainLayout: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
  },
  announcementBar: {
    background: 'linear-gradient(to right, #4f46e5, #7c3aed)',
    color: 'white',
    fontSize: '12px',
    fontWeight: 600,
    textAlign: 'center',
    padding: '8px 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 28px',
    margin: '15px 20px',
    borderRadius: '16px',
    border: '1px solid var(--border-glass)',
    zIndex: 100
  },
  logoGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer'
  },
  logoIconBg: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 10px rgba(79,70,229,0.3)'
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border-glass)',
    borderRadius: '30px',
    padding: '6px 18px',
    width: '100%',
    maxWidth: '420px',
    transition: 'var(--transition-smooth)',
    position: 'relative'
  },
  suggestionsDropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    left: 0,
    right: 0,
    background: 'rgba(15, 14, 32, 0.95)',
    backdropFilter: 'blur(16px)',
    border: '1px solid var(--border-glass)',
    borderRadius: '16px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    zIndex: 1000,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  suggestionItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 16px',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
    borderBottom: '1px solid rgba(255,255,255,0.03)'
  },
  searchIcon: {
    color: 'var(--text-muted)',
    marginRight: '10px'
  },
  searchInput: {
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'white',
    width: '100%',
    fontSize: '14px',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  activeTabBtn: {
    borderColor: 'var(--accent-primary)',
    background: 'rgba(99, 102, 241, 0.12)',
    color: 'white',
    fontWeight: 600
  },
  activeTabAdminBtn: {
    borderColor: 'var(--accent-gold)',
    background: 'rgba(245, 158, 11, 0.12)',
    color: 'white',
    fontWeight: 600
  },
  inactiveTabBtn: {
    background: 'transparent',
    borderColor: 'transparent',
    color: 'var(--text-secondary)'
  },
  headerDivider: {
    width: '1px',
    height: '24px',
    background: 'var(--border-glass)'
  },
  profileBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'var(--bg-secondary)',
    padding: '6px 14px',
    borderRadius: '30px',
    fontSize: '13px',
    border: '1px solid var(--border-glass)'
  },
  roleTag: {
    fontSize: '9px',
    padding: '2px 6px',
    borderRadius: '8px',
    fontWeight: 700,
    textTransform: 'uppercase'
  },
  logoutBtn: {
    padding: '10px',
    borderRadius: '50%',
    borderColor: 'transparent',
    background: 'transparent',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  navWishlistBtn: {
    position: 'relative',
    padding: '10px',
    borderRadius: '50%',
    border: '1px solid var(--border-glass)',
    background: 'transparent',
    cursor: 'pointer'
  },
  wishlistBadge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    background: 'var(--accent-pink)',
    color: 'white',
    fontSize: '9px',
    borderRadius: '50%',
    width: '15px',
    height: '15px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold'
  },
  cartTriggerBtn: {
    position: 'relative',
    height: '38px',
    padding: '0 16px',
    borderRadius: '8px'
  },
  cartBadge: {
    background: 'var(--accent-rose)',
    color: 'white',
    fontSize: '10px',
    borderRadius: '20px',
    padding: '1px 6px',
    marginLeft: '4px',
    fontWeight: 'bold'
  },
  bodyContent: {
    flex: 1,
    padding: '0 20px 40px 20px'
  },
  shopLayout: {
    display: 'grid',
    gridTemplateColumns: '240px 1fr',
    gap: '24px',
    marginTop: '30px'
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
  },
  sidebarBox: {
    padding: '20px',
  },
  sidebarCategoryList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  categoryBtn: {
    background: 'transparent',
    border: '1px solid transparent',
    color: 'var(--text-secondary)',
    padding: '10px 14px',
    textAlign: 'left',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    transition: 'var(--transition-smooth)',
  },
  activeCategoryBtn: {
    background: 'rgba(255, 255, 255, 0.04)',
    border: '1px solid var(--border-glass)',
    color: 'white',
    padding: '10px 14px',
    textAlign: 'left',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
  },
  productsMain: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  itemsCountText: {
    fontSize: '13px',
    color: 'var(--text-muted)',
    fontWeight: 400,
    marginLeft: '8px'
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '20px'
  },
  productCard: {
    display: 'flex',
    flexDirection: 'column',
    position: 'relative'
  },
  cardImageContainer: {
    position: 'relative',
    height: '200px',
    background: '#0d0d1b',
    borderBottom: '1px solid var(--border-glass)',
    overflow: 'hidden'
  },
  productImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
  },
  soldOutBadge: {
    position: 'absolute',
    top: '10px',
    left: '10px',
    background: 'var(--accent-rose)',
    color: 'white',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '10px',
    fontWeight: 700,
    textTransform: 'uppercase'
  },
  lowStockBadge: {
    position: 'absolute',
    top: '10px',
    left: '10px',
    background: 'var(--accent-gold)',
    color: 'black',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '10px',
    fontWeight: 700,
    textTransform: 'uppercase'
  },
  wishlistOverlayBtn: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid transparent',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  productInfo: {
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    flex: 1
  },
  productCategory: {
    fontSize: '11px',
    color: 'var(--accent-secondary)',
    fontWeight: 700,
    textTransform: 'uppercase',
    marginBottom: '5px',
    letterSpacing: '0.5px'
  },
  productTitle: {
    fontSize: '16px',
    fontWeight: 700,
    marginBottom: '6px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    color: 'white'
  },
  productDesc: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    marginBottom: '14px',
    lineHeight: '1.4',
    height: '36px',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden'
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '15px'
  },
  stars: {
    display: 'flex',
    alignItems: 'center',
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 'auto',
    borderTop: '1px solid rgba(255,255,255,0.03)',
    paddingTop: '12px'
  },
  productPrice: {
    fontSize: '20px',
    fontWeight: 800,
    color: 'white'
  },
  heroCarouselContainer: {
    position: 'relative',
    height: '300px',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-md)',
    marginBottom: '30px'
  },
  heroSlide: {
    height: '100%',
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 60px',
    transition: 'background 0.8s ease'
  },
  heroSlideText: {
    maxWidth: '500px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    zIndex: 2,
    animation: 'fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
  },
  heroSlideBadge: {
    fontSize: '10px',
    fontWeight: 700,
    background: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.25)',
    color: 'white',
    padding: '3px 10px',
    borderRadius: '20px',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    marginBottom: '15px'
  },
  heroSlideTitle: {
    fontSize: '36px',
    fontWeight: 800,
    color: 'white',
    lineHeight: '1.1',
    marginBottom: '10px'
  },
  heroSlideSubtitle: {
    fontSize: '16px',
    color: 'rgba(255,255,255,0.85)',
    marginBottom: '8px'
  },
  heroSlideTagline: {
    fontSize: '13px',
    color: 'var(--accent-gold)',
    fontWeight: 600
  },
  heroSlideGraphics: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '20px'
  },
  carouselNavBtn: {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'rgba(15, 14, 32, 0.6)',
    border: '1px solid var(--border-glass)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 3,
    transition: 'var(--transition-smooth)'
  },
  carouselDots: {
    position: 'absolute',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: '8px',
    zIndex: 3
  },
  carouselDot: {
    height: '8px',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  categoriesStrip: {
    marginBottom: '30px'
  },
  categoriesStripTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: 'white',
    marginBottom: '15px'
  },
  categoriesRow: {
    display: 'flex',
    gap: '20px',
    overflowX: 'auto',
    padding: '10px 0 5px 0',
  },
  categoryItemBubble: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    minWidth: '80px'
  },
  categoryBubbleIcon: {
    width: '65px',
    height: '65px',
    borderRadius: '50%',
    border: '1px solid var(--border-glass)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
  },
  categoryBubbleLabel: {
    fontSize: '12px',
    fontWeight: 500,
    textAlign: 'center'
  },
  recommendationsSection: {
    background: 'rgba(99, 102, 241, 0.02)',
    border: '1px solid var(--border-glass)',
    borderRadius: '20px',
    padding: '24px',
    marginBottom: '30px'
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: 'white'
  },
  sectionSubtitle: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    marginTop: '3px'
  },
  recsCountBadge: {
    fontSize: '11px',
    fontWeight: 700,
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border-glass)',
    color: 'var(--text-secondary)',
    padding: '3px 10px',
    borderRadius: '20px'
  },
  recommendationsList: {
    display: 'flex',
    gap: '16px',
    overflowX: 'auto',
    padding: '10px 0'
  },
  recommendationCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    minWidth: '290px',
    maxWidth: '300px',
    padding: '14px',
    borderRadius: '12px',
    boxShadow: 'var(--shadow-sm)'
  },
  recommendationImg: {
    width: '68px',
    height: '68px',
    borderRadius: '8px',
    objectFit: 'cover',
    background: '#0d0d1b',
    border: '1px solid var(--border-glass)'
  },
  recommendationDetails: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    overflow: 'hidden'
  },
  recommendationTitle: {
    fontSize: '14px',
    fontWeight: 700,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    color: 'white'
  },
  recommendationPrice: {
    fontSize: '15px',
    fontWeight: 800,
    color: 'white',
    margin: '3px 0'
  },
  recommendationAddBtn: {
    padding: '4px 10px',
    fontSize: '11px',
    alignSelf: 'flex-start',
    borderRadius: '6px'
  },
  emptyContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '50px 30px',
    textAlign: 'center',
    borderRadius: '16px'
  },
  cartOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(5, 4, 10, 0.75)',
    backdropFilter: 'blur(6px)',
    display: 'flex',
    justifyContent: 'flex-end',
    zIndex: 999
  },
  cartDrawer: {
    width: '100%',
    maxWidth: '410px',
    height: '100%',
    borderRadius: 0,
    borderLeft: '1px solid var(--border-glass)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px',
  },
  cartDrawerHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '16px',
    borderBottom: '1px solid var(--border-glass)'
  },
  drawerCloseBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: '6px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition-smooth)'
  },
  shippingMeterContainer: {
    padding: '14px',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--border-glass)',
    borderRadius: '8px',
    marginTop: '15px'
  },
  shippingMeterTrack: {
    width: '100%',
    height: '6px',
    background: 'var(--bg-tertiary)',
    borderRadius: '3px',
    overflow: 'hidden'
  },
  shippingMeterProgress: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.4s ease'
  },
  cartItemsList: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  emptyCartIconBg: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.02)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px dashed var(--border-glass)'
  },
  cartItemCard: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px',
    gap: '12px',
    position: 'relative'
  },
  cartItemImg: {
    width: '64px',
    height: '64px',
    borderRadius: '8px',
    objectFit: 'cover',
    background: '#0d0d1b',
    border: '1px solid var(--border-glass)'
  },
  cartItemInfo: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    gap: '2px',
    overflow: 'hidden'
  },
  cartItemTitle: {
    fontSize: '14px',
    fontWeight: 700,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    color: 'white'
  },
  cartItemPrice: {
    fontSize: '15px',
    fontWeight: 800,
    color: 'white'
  },
  qtyContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginTop: '5px'
  },
  qtyBtn: {
    padding: '3px',
    borderRadius: '6px',
    background: 'var(--bg-tertiary)'
  },
  cartItemDeleteBtn: {
    padding: '8px',
    borderRadius: '8px',
    border: '1px solid rgba(244, 63, 94, 0.15)',
    background: 'rgba(244, 63, 94, 0.05)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition-smooth)'
  },
  cartFooter: {
    paddingTop: '16px',
    borderTop: '1px solid var(--border-glass)'
  },
  cartPricingBreakdown: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    background: 'rgba(255,255,255,0.01)',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid var(--border-glass)'
  },
  cartPricingRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '13px',
    color: 'var(--text-secondary)'
  },
  checkoutLayout: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: '30px'
  },
  checkoutBox: {
    width: '100%',
    maxWidth: '520px',
    padding: '35px 30px'
  },
  checkoutHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '16px',
    borderBottom: '1px solid var(--border-glass)',
    marginBottom: '25px'
  },
  checkoutStepsIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px'
  },
  stepActive: {
    color: 'var(--accent-primary)',
    fontWeight: 700
  },
  stepInactive: {
    color: 'var(--text-muted)',
    fontWeight: 500
  },
  addressForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  checkoutButtons: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
    marginTop: '25px'
  },
  paymentSection: {
    display: 'flex',
    flexDirection: 'column'
  },
  paymentSummaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.02)',
    padding: '12px 18px',
    borderRadius: '8px',
    border: '1px dashed var(--border-glass)',
    marginBottom: '20px'
  },
  paymentSuccessSplash: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '15px 0'
  },
  successIconRing: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.25)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  creditCardVisual: {
    background: 'linear-gradient(135deg, #181630 0%, #0d0c1c 100%)',
    borderRadius: '16px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
    marginBottom: '20px',
    position: 'relative',
    overflow: 'hidden'
  },
  ccLogoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  ccChip: {
    width: '42px',
    height: '32px',
    background: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)',
    borderRadius: '6px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
  },
  ccLogo: {
    fontSize: '20px',
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: 'rgba(255,255,255,0.95)'
  },
  ccNumber: {
    fontSize: '19px',
    letterSpacing: '3px',
    color: 'white',
    fontFamily: 'monospace'
  },
  ccDetailsRow: {
    display: 'flex',
    gap: '30px'
  },
  ccMutedText: {
    fontSize: '9px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    display: 'block',
    marginBottom: '3px',
    fontWeight: 700,
    letterSpacing: '0.5px'
  },
  ccInput: {
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'white',
    fontFamily: 'monospace',
    fontSize: '15px',
    borderBottom: '1px dashed var(--border-glass)',
    paddingBottom: '3px',
    transition: 'var(--transition-smooth)'
  },
  sandboxHint: {
    fontSize: '12px',
    color: 'var(--accent-gold)',
    background: 'rgba(245, 158, 11, 0.08)',
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid rgba(245, 158, 11, 0.15)',
    marginBottom: '20px',
    textAlign: 'center'
  },
  ordersLayout: {
    marginTop: '15px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  ordersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  orderCard: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  orderHeader: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr 2fr 1fr 1fr',
    paddingBottom: '16px',
    borderBottom: '1px solid var(--border-glass)',
    gap: '15px'
  },
  orderMutedLabel: {
    fontSize: '10px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    display: 'block',
    marginBottom: '4px',
    fontWeight: 700,
    letterSpacing: '0.5px'
  },
  orderTotal: {
    fontSize: '16px',
    fontWeight: 800,
    color: 'white'
  },
  statusBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '30px',
    fontSize: '11px',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  orderItems: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    background: 'rgba(255, 255, 255, 0.01)',
    padding: '15px',
    borderRadius: '10px',
    border: '1px solid var(--border-glass)'
  },
  orderItemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '14px'
  },
  timelineContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 30px',
    background: 'rgba(255, 255, 255, 0.015)',
    borderRadius: '12px',
    border: '1px solid var(--border-glass)',
    marginTop: '10px',
    fontSize: '12px'
  },
  timelineStep: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px'
  },
  timelineBulletActive: {
    color: 'var(--accent-emerald)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    filter: 'drop-shadow(0 0 4px rgba(16,185,129,0.3))'
  },
  timelineBulletInactive: {
    color: 'var(--text-muted)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  timelineBar: {
    flex: 1,
    height: '2px',
    margin: '0 12px'
  },
  adminLayout: {
    display: 'grid',
    gridTemplateColumns: '370px 1fr',
    gap: '24px',
    marginTop: '20px'
  },
  adminFormBox: {
    padding: '24px',
    height: 'fit-content'
  },
  adminFormRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px'
  },
  adminTablesColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  adminTableBox: {
    padding: '24px'
  },
  adminTableWrapper: {
    overflowX: 'auto',
    marginTop: '10px'
  },
  categoryBadge: {
    background: 'rgba(168, 85, 247, 0.1)',
    color: 'var(--accent-secondary)',
    padding: '3px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 600
  },
  paymentMethodSelector: {
    display: 'flex',
    gap: '8px',
    marginBottom: '20px',
    background: 'rgba(255, 255, 255, 0.03)',
    padding: '4px',
    borderRadius: '10px',
    border: '1px solid var(--border-glass)'
  },
  paymentMethodTab: {
    flex: 1,
    padding: '10px 6px',
    borderRadius: '8px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px'
  },
  paymentMethodTabActive: {
    flex: 1,
    padding: '10px 6px',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.08)',
    border: 'none',
    color: 'white',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px'
  },
  upiContainer: {
    padding: '18px',
    marginBottom: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  upiAppsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '10px',
    marginBottom: '10px'
  },
  upiAppBtn: {
    padding: '12px',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--border-glass)',
    color: 'var(--text-secondary)',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  upiAppBtnActive: {
    padding: '12px',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid var(--accent-primary)',
    color: 'white',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    boxShadow: '0 0 10px rgba(168, 85, 247, 0.2)'
  },
  bankingContainer: {
    padding: '18px',
    marginBottom: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  bankGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '10px'
  },
  bankCard: {
    padding: '16px 12px',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--border-glass)',
    color: 'var(--text-secondary)',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  bankCardActive: {
    padding: '16px 12px',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid var(--accent-primary)',
    color: 'white',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    boxShadow: '0 0 10px rgba(168, 85, 247, 0.2)'
  },
  codContainer: {
    padding: '18px',
    marginBottom: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  allOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'rgba(0,0,0,0.6)',
    backdropFilter: 'blur(4px)',
    zIndex: 1100,
    display: 'flex',
    justifyContent: 'flex-start'
  },
  allDrawer: {
    width: '360px',
    height: '100%',
    background: '#090815',
    borderRight: '1px solid var(--border-glass)',
    boxShadow: '10px 0 30px rgba(0,0,0,0.5)',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto'
  },
  allDrawerHeader: {
    background: 'linear-gradient(135deg, #1e1b4b 0%, #1e3a8a 100%)',
    padding: '20px 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid var(--border-glass)'
  },
  allDrawerSection: {
    padding: '16px 24px',
    borderBottom: '1px solid var(--border-glass)'
  },
  allDrawerSectionTitle: {
    fontSize: '14px',
    fontWeight: 800,
    color: 'white',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '12px'
  },
  allDrawerItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 0',
    color: 'var(--text-secondary)',
    fontSize: '14px',
    fontWeight: 500,
    background: 'none',
    border: 'none',
    width: '100%',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'rgba(0,0,0,0.75)',
    backdropFilter: 'blur(8px)',
    zIndex: 1200,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px'
  },
  productModal: {
    width: '100%',
    maxWidth: '1050px',
    maxHeight: '90vh',
    background: '#0a0916',
    border: '1px solid var(--border-glass)',
    borderRadius: '16px',
    boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    position: 'relative'
  },
  modalCloseBtn: {
    position: 'absolute',
    top: '20px',
    right: '20px',
    background: 'rgba(255,255,255,0.05)',
    border: 'none',
    color: 'white',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  modalContent: {
    padding: '30px',
    display: 'flex',
    flexDirection: 'column',
    gap: '30px'
  },
  modalGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '40px',
    alignItems: 'start'
  },
  modalLeftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  modalRightCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px'
  },
  mainImgContainer: {
    background: 'rgba(255,255,255,0.015)',
    borderRadius: '12px',
    border: '1px solid var(--border-glass)',
    padding: '20px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    height: '420px',
    position: 'relative'
  },
  detailMainImg: {
    maxHeight: '100%',
    maxWidth: '100%',
    objectFit: 'contain',
    borderRadius: '8px',
    transition: 'var(--transition-smooth)'
  },
  swatchContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  swatchTitle: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  swatchGrid: {
    display: 'flex',
    gap: '12px'
  },
  colorSwatch: {
    width: '44px',
    height: '44px',
    borderRadius: '8px',
    border: '2px solid transparent',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  },
  colorSwatchActive: {
    width: '44px',
    height: '44px',
    borderRadius: '8px',
    border: '2px solid var(--accent-primary)',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    boxShadow: '0 0 10px rgba(99, 102, 241, 0.4)'
  },
  sizeBtn: {
    padding: '10px 18px',
    borderRadius: '8px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-glass)',
    color: 'var(--text-secondary)',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  sizeBtnActive: {
    padding: '10px 18px',
    borderRadius: '8px',
    background: 'rgba(99, 102, 241, 0.15)',
    border: '1.5px solid var(--accent-primary)',
    color: 'white',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  paymentBadgesRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '6px'
  },
  paymentBadgeItem: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-glass)',
    borderRadius: '6px',
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: 600,
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  highlightRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px',
    background: 'rgba(255, 255, 255, 0.015)',
    padding: '15px',
    borderRadius: '10px',
    border: '1px solid var(--border-glass)',
    fontSize: '13px'
  },
  reviewSectionHeader: {
    fontSize: '18px',
    fontWeight: 700,
    borderBottom: '1px solid var(--border-glass)',
    paddingBottom: '12px',
    marginBottom: '20px',
    color: 'white'
  },
  reviewSummaryBox: {
    background: 'rgba(255,255,255,0.01)',
    borderRadius: '12px',
    border: '1px solid var(--border-glass)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    height: 'fit-content'
  },
  userReviewCard: {
    padding: '20px',
    marginBottom: '15px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  reviewerInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  reviewerAvatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.08)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    color: 'white',
    fontWeight: 700
  },
  verifiedBadge: {
    fontSize: '11px',
    color: 'var(--accent-gold)',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  reviewPhotosList: {
    display: 'flex',
    gap: '8px',
    marginTop: '10px'
  },
  reviewPhotoThumb: {
    width: '70px',
    height: '70px',
    borderRadius: '6px',
    objectFit: 'cover',
    border: '1px solid var(--border-glass)',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)'
  },
  writeReviewBox: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  starSelectRow: {
    display: 'flex',
    gap: '6px',
    cursor: 'pointer'
  },
  fileUploadBtn: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px dashed var(--border-glass)',
    padding: '12px',
    borderRadius: '8px',
    textAlign: 'center',
    cursor: 'pointer',
    color: 'var(--text-secondary)',
    transition: 'var(--transition-smooth)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px'
  },
  authModal: {
    width: '100%',
    maxWidth: '430px',
    padding: '30px 25px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    position: 'relative',
    maxHeight: '90vh',
    overflowY: 'auto'
  },
  modalCloseBtn: {
    position: 'absolute',
    top: '15px',
    right: '15px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: '5px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    transition: 'var(--transition-smooth)'
  },
  reviewPreviewBox: {
    border: '1px solid var(--border-glass)',
    background: 'rgba(255, 255, 255, 0.01)',
    borderRadius: '12px',
    padding: '15px',
    marginTop: '10px'
  }
};
