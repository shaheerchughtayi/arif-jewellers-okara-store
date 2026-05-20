import { useState, useEffect, useContext, createContext, useCallback, useRef } from "react";
import {
  ShoppingCart, X, Plus, Minus, Search, Menu, Star, Shield, Award,
  Truck, Phone, MapPin, Instagram, Facebook, ChevronLeft, ChevronRight,
  Package, Users, TrendingUp, LogOut, Edit2, Trash2, Eye, CheckCircle,
  Clock, XCircle, Send, MessageCircle, Heart, Zap, Crown, Gem, Lock,
  Upload, Settings, Sliders, DollarSign, Image as ImageIcon, Tag, Key
} from "lucide-react";

// ─── CONSTANTS & STYLES ──────────────────────────────────────────────────────
const GOLD = "#D4AF37";

const INITIAL_PRODUCTS = [
  {
    id: "p1", name: "Royal Heritage Bridal Set", nameUrdu: "شاہی وراثت برائیڈل سیٹ",
    category: "Bridal", karat: "22K", price: 485000, salePrice: 425000,
    stock: 4, weight: "85g", tags: "Bridal, Premium, Heritage", badge: "Best Seller",
    images: ["https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=60"],
    description: "An heirloom-grade bridal parure featuring a hand-engraved choker necklace, matching jhumka earrings, maang tikka, and two bangles. Crafted in 22K gold with natural uncut Polki diamonds and Burmese rubies.",
    descUrdu: "22 کیرٹ سونے میں تیار کردہ شاہی برائیڈل سیٹ جس میں قدرتی پولکی ہیرے اور برمی یاقوت شامل ہیں۔"
  },
  {
    id: "p2", name: "Signature Polki Necklace", nameUrdu: "دستخطی پولکی ہار",
    category: "Bridal", karat: "21K", price: 320000, salePrice: 295000,
    stock: 2, weight: "42g", tags: "Necklace, Polki", badge: "Limited",
    images: ["https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=60"],
    description: "Elegant 21K gold traditional necklace adorned with exquisite Polki craftsmanship and fine fresh-water cultured pearls detailing.",
    descUrdu: "نفیس پولکی کاریگری اور عمدہ تازہ پانی کے موتیوں کے ساتھ خوبصورت 21 کیرٹ سونے کا روایتی ہار۔"
  }
];

// ─── LOCAL STORAGE APP STATES PROVIDER ───────────────────────────────────────
const AppContext = createContext();

export function AppProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const local = localStorage.getItem("aj_products");
    return local ? JSON.parse(local) : INITIAL_PRODUCTS;
  });

  const [orders, setOrders] = useState(() => {
    const local = localStorage.getItem("aj_orders");
    return local ? JSON.parse(local) : [];
  });

  const [settings, setSettings] = useState(() => {
    const local = localStorage.getItem("aj_settings");
    return local ? JSON.parse(local) : {
      waNum: "923106911175",
      adminEmail: "admin@arifjewellers.com",
      adminPass: "ArifAdmin@2025",
      announcement: "✨ Flash Sale: Special Discounts Active on Bridal Collections Today!",
      storeAddress: "Block-D, Sarafa Bazar, Okara, Pakistan",
      trustBadgeText: "Chairman Anjuman Tajran Okara City",
      flashSaleActive: true,
      flashSaleDiscount: 10 // Global fallback percentage
    };
  });

  useEffect(() => {
    localStorage.setItem("aj_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("aj_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("aj_settings", JSON.stringify(settings));
  }, [settings]);

  return (
    <AppContext.Provider value={{ products, setProducts, orders, setOrders, settings, setSettings }}>
      {children}
    </AppContext.Provider>
  );
}

// ─── MAIN MASTER CONTAINER ───────────────────────────────────────────────────
export default function ArifJewellers() {
  return (
    <AppProvider>
      <MainAppLayout />
    </AppProvider>
  );
}

function MainAppLayout() {
  const { settings } = useContext(AppContext);
  const [view, setView] = useState("home"); // home | product | cart | checkout | admin
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [cart, setCart] = useState([]);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const navigateTo = (destination, prodId = null) => {
    setSelectedProductId(prodId);
    setView(destination);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addToCart = (product, quantity, variant) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.variant === variant);
      if (existing) {
        return prev.map(item => item.product.id === product.id && item.variant === variant 
          ? { ...item, qty: item.qty + quantity } : item);
      }
      return [...prev, { product, qty: quantity, variant }];
    });
  };

  return (
    <div style={{ backgroundColor: "#000000", color: "#FFFFFF", minHeight: "100vh", fontFamily: "sans-serif" }}>
      {/* Dynamic Scrolling Announcement Bar */}
      <div style={{ background: "linear-gradient(90deg, #A47C24, #D4AF37, #A47C24)", color: "#000", padding: "8px 0", fontSize: "13px", fontWeight: "bold", overflow: "hidden", whiteSpace: "nowrap" }}>
        <div style={{ display: "inline-block", animation: "marquee 25s linear infinite", paddingLeft: "100%" }}>
          {settings.announcement} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Guaranteed 100% Pure Certified Gold Custom Jewelry Sizing Available
        </div>
      </div>

      <HeaderNavbar currentView={view} navigateTo={navigateTo} cartCount={cart.reduce((sum, i) => sum + i.qty, 0)} logoutAdmin={() => setIsAdminLoggedIn(false)} isAdmin={isAdminLoggedIn} />

      {view === "home" && <HomePage navigateTo={navigateTo} />}
      {view === "product" && <ProductDetailPage productId={selectedProductId} addToCart={addToCart} navigateTo={navigateTo} />}
      {view === "cart" && <CartPage cart={cart} setCart={setCart} navigateTo={navigateTo} />}
      {view === "checkout" && <CheckoutPage cart={cart} setCart={setCart} navigateTo={navigateTo} />}
      {view === "admin" && <AdminPanelPage isLoggedIn={isAdminLoggedIn} setIsLoggedIn={setIsAdminLoggedIn} />}

      <FooterSection navigateTo={navigateTo} />

      {/* Floating Global Custom Core Style Definitions */}
      <style>{`
        @keyframes marquee { 0% { transform: translate3d(0, 0, 0); } 100% { transform: translate3d(-100%, 0, 0); } }
        .interactive-btn { transition: all 0.2s ease-in-out; cursor: pointer; }
        .interactive-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }
        .input-dark { background: #111; border: 1px solid #333; color: white; padding: 12px; border-radius: 6px; outline: none; }
        .input-dark:focus { border-color: ${GOLD}; }
      `}</style>
    </div>
  );
}

// ─── NAV BAR COMPONENT ───────────────────────────────────────────────────────
function HeaderNavbar({ currentView, navigateTo, cartCount, logoutAdmin, isAdmin }) {
  return (
    <nav style={{ borderBottom: "1px solid #222", padding: "16px 24px", display: "flex", justifyContent: "between", alignItems: "center", sticky: "top", background: "#000", zIndex: 50 }}>
      <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
        <h1 onClick={() => navigateTo("home")} style={{ fontSize: "22px", fontWeight: "900", letterSpacing: "1.5px", color: "#FFF", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}>
          <Gem size={22} style={{ color: GOLD }} /> ARIF <span style={{ color: GOLD, fontWeight: "300" }}>JEWELLERS</span>
        </h1>
        <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
          <span className="interactive-btn" onClick={() => navigateTo("home")} style={{ color: currentView === "home" ? GOLD : "#AAA", fontSize: "14px", fontWeight: "600" }}>Home Showcase</span>
          {isAdmin ? (
            <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
              <span className="interactive-btn" onClick={() => navigateTo("admin")} style={{ color: GOLD, fontSize: "14px", display: "flex", alignItems: "center", gap: "4px" }}><Settings size={14} /> Admin Portal</span>
              <LogOut size={18} className="interactive-btn" style={{ color: "#FF4D4D" }} onClick={logoutAdmin} />
            </div>
          ) : (
            <span className="interactive-btn" onClick={() => navigateTo("admin")} style={{ color: "#777", fontSize: "14px" }}><Lock size={12} style={{ inline: "true", marginRight: "4px" }} /> Login</span>
          )}
          <div onClick={() => navigateTo("cart")} style={{ position: "relative", cursor: "pointer" }} className="interactive-btn">
            <ShoppingCart size={22} style={{ color: currentView === "cart" ? GOLD : "#FFF" }} />
            {cartCount > 0 && (
              <span style={{ position: "absolute", top: "-8px", right: "-10px", background: GOLD, color: "#000", fontSize: "11px", fontWeight: "bold", borderRadius: "50%", padding: "2px 6px" }}>{cartCount}</span>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

// ─── CLIENT VIEW: HOMEPAGE ───────────────────────────────────────────────────
function HomePage({ navigateTo }) {
  const { products, settings } = useContext(AppContext);
  const [filter, setFilter] = useState("All");
  const categories = ["All", "Bridal", "Bangles", "Rings", "Bracelets"];

  const filtered = filter === "All" ? products : products.filter(p => p.category === filter);

  return (
    <div>
      {/* Luxury Immersive Hero Board */}
      <div style={{ padding: "80px 24px", textAlign: "center", background: "radial-gradient(circle, #15120C 0%, #000000 100%)", borderBottom: "1px solid #1a1a1a" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", border: "1px solid #44321A", padding: "6px 16px", borderRadius: "30px", marginBottom: "20px", background: "#0D0B07" }}>
          <Crown size={14} style={{ color: GOLD }} />
          <span style={{ color: GOLD, fontSize: "12px", tracking: "2px", fontWeight: "bold", textTransform: "uppercase" }}>{settings.trustBadgeText}</span>
        </div>
        <h2 style={{ fontSize: "48px", fontWeight: "800", maxWidth: "800px", margin: "0 auto 16px auto", lineHeight: "1.1", letterSpacing: "-0.5px" }}>
          The Elite Standard Of Elegant <span style={{ color: GOLD }}>Gold Craftsmanship</span>
        </h2>
        <p style={{ color: "#888", maxWidth: "550px", margin: "0 auto 32px auto", fontSize: "15px", lineHeight: "1.6" }}>
          Discover exquisite bridal collections, traditional bangles, and customized structural geometry designs defining your moments across Okara.
        </p>
        <button onClick={() => { const el = document.getElementById("catalog-grid"); el?.scrollIntoView({ behavior: "smooth" }); }} style={{ background: GOLD, color: "#000", fontWeight: "bold", padding: "14px 36px", borderRadius: "6px", border: "none" }} className="interactive-btn">
          Browse Live Vault Collections
        </button>
      </div>

      {/* Catalog Filters and Display Grid */}
      <div id="catalog-grid" style={{ padding: "60px 24px", maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", marginBottom: "40px", borderBottom: "1px solid #222", paddingBottom: "20px" }}>
          <div>
            <h3 style={{ fontSize: "24px", fontWeight: "bold" }}>Our Showcase Grid</h3>
            <p style={{ color: "#666", fontSize: "13px", marginTop: "4px" }}>Click items to explore variant options or buy straight via WhatsApp</p>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {categories.map(c => (
              <button key={c} onClick={() => setFilter(c)} style={{ background: filter === c ? GOLD : "#111", color: filter === c ? "#000" : "#AAA", border: `1px solid ${filter === c ? GOLD : "#333"}`, padding: "8px 18px", borderRadius: "4px", fontSize: "13px", fontWeight: "600" }} className="interactive-btn">
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Showcase Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "32px" }}>
          {filtered.map(product => {
            const displayImage = product.images && product.images.length > 0 ? product.images[0] : "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=60";
            return (
              <div key={product.id} onClick={() => navigateTo("product", product.id)} style={{ background: "#0B0B0B", border: "1px solid #1A1A1A", borderRadius: "8px", overflow: "hidden", cursor: "pointer" }} className="interactive-btn">
                <div style={{ height: "300px", background: "#151515", position: "relative", overflow: "hidden" }}>
                  {product.badge && (
                    <span style={{ position: "absolute", top: "12px", left: "12px", background: "#C53030", color: "#FFF", fontSize: "10px", padding: "4px 8px", borderRadius: "3px", fontWeight: "bold" }}>{product.badge}</span>
                  )}
                  {product.salePrice && (
                    <span style={{ position: "absolute", top: "12px", right: "12px", background: GOLD, color: "#000", fontSize: "10px", padding: "4px 8px", borderRadius: "3px", fontWeight: "bold" }}><Zap size={10} style={{ display: "inline", marginRight: "2px" }} /> SALE</span>
                  )}
                  <img src={displayImage} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div style={{ padding: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "4px" }}>
                    <span style={{ color: GOLD, fontSize: "11px", fontWeight: "bold", tracking: "1px" }}>{product.karat} GOLD • {product.weight || "N/A"}</span>
                    <span style={{ color: "#666", fontSize: "12px" }}>{product.category}</span>
                  </div>
                  <h4 style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "2px" }}>{product.name}</h4>
                  <p style={{ dir: "rtl", textAlign: "right", color: "#8A7343", fontSize: "16px", marginBottom: "12px", fontFamily: "serif" }}>{product.nameUrdu}</p>
                  
                  <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                    <span style={{ color: GOLD, fontSize: "18px", fontWeight: "800" }}>Rs. {(product.salePrice || product.price).toLocaleString()}</span>
                    {product.salePrice && (
                      <span style={{ color: "#555", fontSize: "13px", textDecoration: "line-through" }}>Rs. {product.price.toLocaleString()}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── CLIENT VIEW: DETAILED PRODUCT DISPLAY ───────────────────────────────────
function ProductDetailPage({ productId, addToCart, navigateTo }) {
  const { products, settings } = useContext(AppContext);
  const product = products.find(p => p.id === productId);
  
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedSize, setSelectedSize] = useState("Standard");

  if (!product) return <div style={{ padding: "100px", textAlign: "center" }}>Product missing.</div>;

  const imagesList = product.images && product.images.length > 0 ? product.images : ["https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=60"];

  const triggerDirectWhatsApp = () => {
    const text = `Assalam-o-Alaikum Arif Jewellers, I want to inquire/order:\n\n*Product:* ${product.name}\n*Category:* ${product.category}\n*Size/Variant:* ${selectedSize}\n*Price:* Rs. ${(product.salePrice || product.price).toLocaleString()}\n\nPlease verify daily gold rate adjustments.`;
    window.open(`https://wa.me/${settings.waNum}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div style={{ padding: "40px 24px", maxWidth: "1100px", margin: "0 auto" }}>
      <button onClick={() => navigateTo("home")} style={{ background: "none", border: "none", color: "#AAA", display: "flex", alignItems: "center", gap: "6px", marginBottom: "30px", cursor: "pointer" }}>
        <ChevronLeft size={16} /> Back to showcase vault
      </button>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "40px" }}>
        {/* Left Column Gallery System */}
        <div>
          <div style={{ height: "450px", background: "#111", border: "1px solid #222", borderRadius: "8px", overflow: "hidden" }}>
            <img src={imagesList[activeImgIdx]} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          {imagesList.length > 1 && (
            <div style={{ display: "flex", gap: "10px", marginTop: "12px", overflowX: "auto" }}>
              {imagesList.map((img, i) => (
                <div key={i} onClick={() => setActiveImgIdx(i)} style={{ width: "70px", height: "70px", border: `2px solid ${activeImgIdx === i ? GOLD : "#222"}`, borderRadius: "4px", overflow: "hidden", cursor: "pointer", flexShrink: 0 }}>
                  <img src={img} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Action Conversion Block */}
        <div>
          <span style={{ color: GOLD, fontSize: "12px", fontWeight: "bold" }}>{product.karat} PURE GOLD ACCREDITATION • {product.weight || "Variable"}g</span>
          <h2 style={{ fontSize: "32px", fontWeight: "bold", marginTop: "6px", marginBottom: "2px" }}>{product.name}</h2>
          <p style={{ dir: "rtl", textAlign: "right", color: "#8A7343", fontSize: "20px", marginBottom: "20px", fontFamily: "serif" }}>{product.nameUrdu}</p>

          <div style={{ display: "flex", alignItems: "baseline", gap: "12px", marginBottom: "24px" }}>
            <span style={{ color: GOLD, fontSize: "28px", fontWeight: "900" }}>Rs. {(product.salePrice || product.price).toLocaleString()}</span>
            {product.salePrice && (
              <span style={{ color: "#555", fontSize: "16px", textDecoration: "line-through" }}>Rs. {product.price.toLocaleString()}</span>
            )}
          </div>

          <p style={{ color: "#AAA", fontSize: "14px", lineHeight: "1.6", marginBottom: "24px" }}>{product.description}</p>
          <p style={{ dir: "rtl", textAlign: "right", color: "#666", fontSize: "14px", lineHeight: "1.6", marginBottom: "24px", fontFamily: "serif" }}>{product.descUrdu}</p>

          {/* Sizing Layout */}
          <div style={{ marginBottom: "20px" }}>
            <label style={{ fontSize: "12px", fontWeight: "bold", color: "#888", textTransform: "uppercase" }}>Select Custom Sizing Scale</label>
            <select value={selectedSize} onChange={(e) => setSelectedSize(e.target.value)} style={{ width: "100%", background: "#111", border: "1px solid #333", color: "#FFF", padding: "10px", borderRadius: "4px", marginTop: "6px" }}>
              <option>Standard Fit</option>
              {product.category === "Rings" && [14,16,18,20,22].map(n => <option key={n}>Ring Size {n}</option>)}
              {product.category === "Bangles" && ["2.2", "2.4", "2.6", "2.8"].map(n => <option key={n}>Bangle Diameter {n}</option>)}
              <option>Custom Measurement (Discuss via WhatsApp)</option>
            </select>
          </div>

          {/* Quantity Layout */}
          <div style={{ marginBottom: "32px" }}>
            <label style={{ fontSize: "12px", fontWeight: "bold", color: "#888" }}>VOLUME QUANTITY</label>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginTop: "6px" }}>
              <div style={{ display: "inline-flex", border: "1px solid #333", borderRadius: "4px" }}>
                <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ background: "none", border: "none", color: "#FFF", padding: "10px 14px", cursor: "pointer" }}><Minus size={14} /></button>
                <span style={{ padding: "10px 14px", borderLeft: "1px solid #333", borderRight: "1px solid #333", fontSize: "14px", width: "30px", textAlign: "center" }}>{qty}</span>
                <button onClick={() => setQty(qty + 1)} style={{ background: "none", border: "none", color: "#FFF", padding: "10px 14px", cursor: "pointer" }}><Plus size={14} /></button>
              </div>
              <span style={{ color: "#FF4D4D", fontSize: "12px", fontWeight: "bold", display: "flex", alignItems: "center", gap: "4px" }}>
                <Clock size={12} /> Dynamic Scarcity: Only {product.stock || 3} left in vault storage!
              </span>
            </div>
          </div>

          {/* Triple-Threat Hybrid Action Stack */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <button onClick={() => { addToCart(product, qty, selectedSize); navigateTo("cart"); }} style={{ width: "100%", background: "none", border: `2px solid ${GOLD}`, color: GOLD, fontWeight: "bold", padding: "14px", borderRadius: "6px" }} className="interactive-btn">
              Add Item to Shopping Cart
            </button>
            <button onClick={triggerDirectWhatsApp} style={{ width: "100%", background: "#25D366", color: "#000", fontWeight: "bold", padding: "14px", borderRadius: "6px", border: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }} className="interactive-btn">
              <MessageCircle size={18} /> Instantly Inquire / Order via WhatsApp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CLIENT VIEW: SHOPPING CART OVERVIEW ─────────────────────────────────────
function CartPage({ cart, setCart, navigateTo }) {
  const total = cart.reduce((sum, item) => sum + (item.product.salePrice || item.product.price) * item.qty, 0);

  const updateQty = (idx, amount) => {
    setCart(prev => prev.map((item, i) => i === idx ? { ...item, qty: Math.max(1, item.qty + amount) } : item));
  };

  const removeItem = (idx) => {
    setCart(prev => prev.filter((_, i) => i !== idx));
  };

  if (cart.length === 0) {
    return (
      <div style={{ padding: "80px 24px", textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
        <ShoppingCart size={48} style={{ color: "#333", margin: "0 auto 16px auto" }} />
        <h3 style={{ fontSize: "20px", fontWeight: "bold" }}>Your Cart is Empty</h3>
        <p style={{ color: "#666", fontSize: "13px", marginTop: "6px", marginBottom: "24px" }}>Add certified gold items from our active showcase collections to build an order.</p>
        <button onClick={() => navigateTo("home")} style={{ background: GOLD, color: "#000", fontWeight: "bold", padding: "12px 28px", borderRadius: "4px", border: "none" }} className="interactive-btn">Return to Vault</button>
      </div>
    );
  }

  return (
    <div style={{ padding: "40px 24px", maxWidth: "800px", margin: "0 auto" }}>
      <h3 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "24px" }}>Shopping Vault Cart</h3>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {cart.map((item, idx) => {
          const img = item.product.images && item.product.images.length > 0 ? item.product.images[0] : "";
          return (
            <div key={idx} style={{ display: "flex", gap: "16px", background: "#0B0B0B", border: "1px solid #1A1A1A", padding: "16px", borderRadius: "6px", alignItems: "center" }}>
              <img src={img} style={{ width: "70px", height: "70px", objectFit: "cover", borderRadius: "4px", background: "#111" }} />
              <div style={{ flexGrow: 1 }}>
                <h4 style={{ fontWeight: "bold", fontSize: "15px" }}>{item.product.name}</h4>
                <p style={{ color: GOLD, fontSize: "11px", marginTop: "2px" }}>Size Config: {item.variant}</p>
                <span style={{ fontSize: "13px", color: "#888", display: "inline-block", marginTop: "4px" }}>Rs. {(item.product.salePrice || item.product.price).toLocaleString()}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid #333", borderRadius: "4px" }}>
                <button onClick={() => updateQty(idx, -1)} style={{ background: "none", border: "none", color: "#FFF", padding: "6px 10px", cursor: "pointer" }}><Minus size={12} /></button>
                <span style={{ padding: "0 8px", fontSize: "13px" }}>{item.qty}</span>
                <button onClick={() => updateQty(idx, 1)} style={{ background: "none", border: "none", color: "#FFF", padding: "6px 10px", cursor: "pointer" }}><Plus size={12} /></button>
              </div>
              <button onClick={() => removeItem(idx)} style={{ background: "none", border: "none", color: "#777", cursor: "pointer" }} className="interactive-btn">
                <X size={18} />
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: "32px", borderTop: "1px solid #222", paddingWith: "20px", paddingTop: "20px", textAlign: "right" }}>
        <span style={{ color: "#888", fontSize: "14px" }}>Subtotal Valuation:</span>
        <h4 style={{ fontSize: "28px", fontWeight: "900", color: GOLD, marginTop: "4px", marginBottom: "24px" }}>Rs. {total.toLocaleString()}</h4>
        <button onClick={() => navigateTo("checkout")} style={{ background: GOLD, color: "#000", fontWeight: "bold", padding: "14px 40px", borderRadius: "6px", border: "none", fontSize: "15px" }} className="interactive-btn">
          Proceed to Order Validation
        </button>
      </div>
    </div>
  );
}

// ─── CLIENT VIEW: CHECKOUT & AUTOMATED WHATSAPP ROUTING ─────────────────────
function CheckoutPage({ cart, setCart, navigateTo }) {
  const { setOrders, settings } = useContext(AppContext);
  const [form, setForm] = useState({ name: "", phone: "", address: "", city: "Okara", payment: "Cash on Delivery" });
  
  const total = cart.reduce((sum, item) => sum + (item.product.salePrice || item.product.price) * item.qty, 0);

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address) return alert("Please fill out required fields.");

    const newOrder = {
      id: "AJ-" + Math.floor(1000 + Math.random() * 9000),
      customer: form.name,
      phone: form.phone,
      address: `${form.address}, ${form.city}`,
      payment: form.payment,
      total: total,
      status: "Pending",
      items: cart.map(i => ({ name: i.product.name, qty: i.qty, variant: i.variant }))
    };

    // Save order token into context tracking state
    setOrders(prev => [newOrder, ...prev]);

    // Format dynamic text structure for direct forward dispatch linking to WhatsApp
    let itemListing = "";
    cart.forEach((item, index) => {
      itemListing += `${index + 1}. ${item.product.name} (Qty: ${item.qty}, Size: ${item.variant})\n`;
    });

    const waText = `✨ *NEW ORDER ACCREDITATION: ${newOrder.id}*\n\n` +
                   `👤 *Customer Name:* ${form.name}\n` +
                   `📞 *Phone Number:* ${form.phone}\n` +
                   `📍 *Delivery Destination:* ${newOrder.address}\n` +
                   `💳 *Payment Method:* ${form.payment}\n\n` +
                   `📦 *Items Ordered:* \n${itemListing}\n` +
                   `💰 *Total Valuation:* Rs. ${total.toLocaleString()}\n\n` +
                   `Please confirm current market market spot gold rates for processing validation.`;

    setCart([]); // Clear client cart reference state variables
    alert("Order parsed successfully! Moving to secure validation via WhatsApp.");
    window.open(`https://wa.me/${settings.waNum}?text=${encodeURIComponent(waText)}`, "_blank");
    navigateTo("home");
  };

  return (
    <div style={{ padding: "40px 24px", maxWidth: "600px", margin: "0 auto" }}>
      <h3 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px" }}>Order Checkout Validation</h3>
      <form onSubmit={handleSubmitOrder} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <input type="text" placeholder="Full Client Name *" required className="input-dark" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input type="tel" placeholder="Active WhatsApp Phone Number *" required className="input-dark" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        <input type="text" placeholder="Complete Street Delivery Address *" required className="input-dark" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
        <input type="text" placeholder="City Location (Default: Okara) *" className="input-dark" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
        
        <div>
          <label style={{ fontSize: "12px", fontWeight: "bold", color: "#888" }}>PAYMENT LOGISTICS SELECTION</label>
          <select className="input-dark" style={{ width: "100%", marginTop: "6px" }} value={form.payment} onChange={e => setForm({ ...form, payment: e.target.value })}>
            <option>Cash on Delivery</option>
            <option>Bank Wire Transfer (Pre-payment verification)</option>
            <option>EasyPaisa / JazzCash Direct Balance Transfer</option>
          </select>
        </div>

        <div style={{ background: "#0B0B0B", border: "1px solid #222", padding: "16px", borderRadius: "6px", marginTop: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}><span>Items:</span><span>{cart.reduce((s,i)=>s+i.qty,0)}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", color: GOLD, fontSize: "18px" }}><span>Total Due Value:</span><span>Rs. {total.toLocaleString()}</span></div>
        </div>

        <button type="submit" style={{ background: GOLD, color: "#000", fontWeight: "bold", padding: "14px", borderRadius: "6px", border: "none", fontSize: "15px", marginTop: "12px" }} className="interactive-btn">
          Finalize & Forward to WhatsApp
        </button>
      </form>
    </div>
  );
}

// ─── ADMIN HUB PORTAL: SECURE LOGIN AND STATE CRUD MANAGEMENT ───────────────
function AdminPanelPage({ isLoggedIn, setIsLoggedIn }) {
  const { products, setProducts, orders, setOrders, settings, setSettings } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState("products"); // products | orders | configuration | flash
  
  // Login State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Product Modals Config
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const fileInputRef = useRef(null);

  // Bulk Adjustment States
  const [bulkCategory, setBulkCategory] = useState("All");
  const [bulkPercent, setBulkPercent] = useState("");

  const handleAdminAuth = (e) => {
    e.preventDefault();
    if (email === settings.adminEmail && password === settings.adminPass) {
      setIsLoggedIn(true);
      setLoginError("");
    } else {
      setLoginError("Invalid credentials parsed. Double check entries.");
    }
  };

  // Multiple base64 Local File Upload Handler File Reader
  const handleMultipleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files || files.length === 0) return;

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Str = reader.result;
        setEditingProduct(prev => ({
          ...prev,
          images: [...(prev.images || []), base64Str]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImageFromEditing = (indexToRemove) => {
    setEditingProduct(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== indexToRemove)
    }));
  };

  const saveProductForm = (e) => {
    e.preventDefault();
    if (!editingProduct.name || !editingProduct.price) return alert("Fill mandatory components.");

    if (editingProduct.isNew) {
      const finalNew = { ...editingProduct, id: "p-" + Date.now() };
      delete finalNew.isNew;
      setProducts(prev => [finalNew, ...prev]);
    } else {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? editingProduct : p));
    }
    setShowProductModal(false);
    setEditingProduct(null);
  };

  const deleteProductItem = (id) => {
    if (confirm("Are you sure you want to delete this item?")) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  const triggerBulkPriceAdjustment = () => {
    const scalar = parseFloat(bulkPercent);
    if (isNaN(scalar) || scalar === 0) return alert("Enter valid modification metrics.");
    
    setProducts(prev => prev.map(p => {
      if (bulkCategory !== "All" && p.category !== bulkCategory) return p;
      const parsedMod = Math.round(p.price * (1 + scalar / 100));
      const parsedSaleMod = p.salePrice ? Math.round(p.salePrice * (1 + scalar / 100)) : null;
      return { ...p, price: parsedMod, salePrice: parsedSaleMod };
    }));
    alert("Bulk valuations adjusted successfully across target components!");
    setBulkPercent("");
  };

  const updateOrderStatus = (id, nextStatus) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: nextStatus } : o));
  };

  if (!isLoggedIn) {
    return (
      <div style={{ padding: "80px 24px", maxWidth: "420px", margin: "0 auto" }}>
        <div style={{ background: "#0B0B0B", border: "1px solid #222", padding: "32px", borderRadius: "8px", textAlign: "center" }}>
          <Lock size={32} style={{ color: GOLD, margin: "0 auto 16px auto" }} />
          <h3 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "24px" }}>Admin Configuration Sign In</h3>
          <form onSubmit={handleAdminAuth} style={{ display: "flex", flexDirection: "column", gap: "16px", textAlign: "left" }}>
            <input type="email" placeholder="Admin Registered Email" required className="input-dark" value={email} onChange={e => setEmail(e.target.value)} />
            <input type="password" placeholder="System Protection Key" required className="input-dark" value={password} onChange={e => setPassword(e.target.value)} />
            {loginError && <p style={{ color: "#FF4D4D", fontSize: "12px", fontWeight: "bold" }}>{loginError}</p>}
            <button type="submit" style={{ background: GOLD, color: "#000", fontWeight: "bold", padding: "12px", borderRadius: "4px", border: "none" }} className="interactive-btn">Authorize Node Access</button>
          </form>
          <p style={{ fontSize: "11px", color: "#444", marginTop: "16px" }}>Seeded Default Profile: admin@arifjewellers.com / ArifAdmin@2025</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "40px 24px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Admin Panel Header tabs */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", marginBottom: "32px" }}>
        <div>
          <h2>Operational Dashboard Panel</h2>
          <p style={{ color: "#666", fontSize: "13px" }}>Manage localized products, bulk adjustments, metrics, and security vectors.</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {["products", "orders", "flash", "configuration"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ background: activeTab === tab ? GOLD : "#111", color: activeTab === tab ? "#000" : "#AAA", padding: "8px 16px", border: "none", borderRadius: "4px", textTransform: "capitalize", fontWeight: "bold" }} className="interactive-btn">
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: PRODUCT CATALOG CRUD MANAGEMENT */}
      {activeTab === "products" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", flexWrap: "wrap", background: "#0B0B0B", border: "1px solid #1A1A1A", padding: "20px", borderRadius: "6px", marginBottom: "32px", alignItems: "center" }}>
            <div>
              <h4 style={{ fontWeight: "bold", display: "flex", alignItems: "center", gap: "6px" }}><Sliders size={16} style={{ color: GOLD }} /> Fast Global Price Adjustments</h4>
              <p style={{ color: "#555", fontSize: "12px", marginTop: "2px" }}>Mass increment/decrement values across active stock elements instantly.</p>
            </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
              <select className="input-dark" style={{ padding: "8px" }} value={bulkCategory} onChange={e => setBulkCategory(e.target.value)}>
                <option>All Categories</option>
                <option>Bridal</option>
                <option>Bangles</option>
                <option>Rings</option>
                <option>Bracelets</option>
              </select>
              <input type="number" placeholder="Percentage (e.g. 5 or -10)" className="input-dark" style={{ padding: "8px", width: "180px" }} value={bulkPercent} onChange={e => setBulkPercent(e.target.value)} />
              <button onClick={triggerBulkPriceAdjustment} style={{ background: "#FFF", color: "#000", fontWeight: "bold", padding: "10px 16px", borderRadius: "4px", border: "none" }} className="interactive-btn">Execute Scaling</button>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: "bold" }}>Total Vault Inventory List ({products.length})</h3>
            <button onClick={() => { setEditingProduct({ isNew: true, name: "", nameUrdu: "", category: "Bridal", karat: "22K", price: 0, salePrice: "", stock: 5, weight: "", tags: "", badge: "", images: [], description: "", descUrdu: "" }); setShowProductModal(true); }} style={{ background: GOLD, color: "#000", fontWeight: "bold", padding: "10px 20px", border: "none", borderRadius: "4px", display: "flex", alignItems: "center", gap: "6px" }} className="interactive-btn">
              <Plus size={16} /> Add New Luxury Product
            </button>
          </div>

          {/* Catalog Render Table */}
          <div style={{ overflowX: "auto", border: "1px solid #1A1A1A", borderRadius: "6px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#050505", fontSize: "14px", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#111", borderBottom: "1px solid #222", color: "#888" }}>
                  <th style={{ padding: "12px" }}>Item Visual</th>
                  <th style={{ padding: "12px" }}>Name / Category</th>
                  <th style={{ padding: "12px" }}>Specs / Karat</th>
                  <th style={{ padding: "12px" }}>Price Metrics</th>
                  <th style={{ padding: "12px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} style={{ borderBottom: "1px solid #161616" }}>
                    <td style={{ padding: "12px" }}>
                      <img src={p.images && p.images.length > 0 ? p.images[0] : ""} style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "4px", background: "#222" }} />
                    </td>
                    <td style={{ padding: "12px" }}>
                      <div style={{ fontWeight: "bold" }}>{p.name}</div>
                      <div style={{ fontSize: "11px", color: GOLD }}>{p.category}</div>
                    </td>
                    <td style={{ padding: "12px" }}>
                      <div>{p.karat} • {p.weight}g</div>
                      <div style={{ fontSize: "12px", color: "#555" }}>Stock Count: {p.stock}</div>
                    </td>
                    <td style={{ padding: "12px" }}>
                      <div style={{ color: GOLD, fontWeight: "bold" }}>Rs. {p.price.toLocaleString()}</div>
                      {p.salePrice && <div style={{ fontSize: "11px", color: "#555" }}>Sale: Rs. {p.salePrice.toLocaleString()}</div>}
                    </td>
                    <td style={{ padding: "12px" }}>
                      <div style={{ display: "flex", gap: "12px" }}>
                        <Edit2 size={16} style={{ color: "#FFF", cursor: "pointer" }} onClick={() => { setEditingProduct({ ...p }); setShowProductModal(true); }} />
                        <Trash2 size={16} style={{ color: "#FF4D4D", cursor: "pointer" }} onClick={() => deleteProductItem(p.id)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ORDER MANAGEMENT DISPATCH ROUTING LIST */}
      {activeTab === "orders" && (
        <div style={{ overflowX: "auto", border: "1px solid #1A1A1A", borderRadius: "6px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", background: "#050505", fontSize: "14px", textAlign: "left" }}>
            <thead>
              <tr style={{ background: "#111", borderBottom: "1px solid #222", color: "#888" }}>
                <th style={{ padding: "12px" }}>Order ID</th>
                <th style={{ padding: "12px" }}>Client Particulars</th>
                <th style={{ padding: "12px" }}>Line Item Summary</th>
                <th style={{ padding: "12px" }}>Valuation Total</th>
                <th style={{ padding: "12px" }}>Workflow State</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: "40px", textAlign: "center", color: "#555" }}>No tracking invoices found.</td></tr>
              ) : (
                orders.map(o => (
                  <tr key={o.id} style={{ borderBottom: "1px solid #161616" }}>
                    <td style={{ padding: "12px", color: GOLD, fontWeight: "bold" }}>{o.id}</td>
                    <td style={{ padding: "12px" }}>
                      <div style={{ fontWeight: "bold" }}>{o.customer}</div>
                      <div style={{ fontSize: "11px", color: "#888" }}>{o.phone}</div>
                      <div style={{ fontSize: "11px", color: "#505050" }}>{o.address}</div>
                    </td>
                    <td style={{ padding: "12px", fontSize: "12px" }}>
                      {o.items?.map((item, idx) => <div key={idx}>• {item.name} (x{item.qty}) <span style={{ color: GOLD }}>[{item.variant}]</span></div>)}
                    </td>
                    <td style={{ padding: "12px", color: GOLD, fontWeight: "bold" }}>Rs. {o.total.toLocaleString()}</td>
                    <td style={{ padding: "12px" }}>
                      <select value={o.status} onChange={e => updateOrderStatus(o.id, e.target.value)} style={{ background: "#111", border: "1px solid #333", color: "#FFF", padding: "6px", borderRadius: "4px" }}>
                        <option>Pending</option>
                        <option>Confirmed</option>
                        <option>Shipped</option>
                        <option>Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: FLASH SALE PROMOTIONS MANAGER */}
      {activeTab === "flash" && (
        <div style={{ background: "#0B0B0B", border: "1px solid #222", padding: "24px", borderRadius: "8px", maxWidth: "600px" }}>
          <h4 style={{ fontSize: "18px", fontWeight: "bold", color: GOLD, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}><Zap size={18} /> Interactive Flash Sales Configurations</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <input type="checkbox" id="fsActive" checked={settings.flashSaleActive} onChange={e => setSettings({ ...settings, flashSaleActive: e.target.checked })} style={{ transform: "scale(1.3)", cursor: "pointer" }} />
              <label htmlFor="fsActive" style={{ fontWeight: "bold", cursor: "pointer" }}>Enable Live Flash Sale Promotion Badges Globally</label>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "13px", color: "#888" }}>Fallback Flash Sale Discount Percentage (%)</label>
              <input type="number" className="input-dark" value={settings.flashSaleDiscount} onChange={e => setSettings({ ...settings, flashSaleDiscount: parseInt(e.target.value) || 0 })} />
            </div>
            <p style={{ fontSize: "12px", color: "#555", lineHeight: "1.5" }}>Note: Activating the global flash controller displays visual "SALE" flags on all product cards to enhance user psychological checkouts.</p>
          </div>
        </div>
      )}

      {/* TAB 4: STORE SETTINGS PROFILE SECURITY PANEL */}
      {activeTab === "configuration" && (
        <div style={{ background: "#0B0B0B", border: "1px solid #222", padding: "24px", borderRadius: "8px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "32px" }}>
          {/* Security Profiles Panel */}
          <div>
            <h4 style={{ fontSize: "16px", fontWeight: "bold", color: GOLD, marginBottom: "16px", display: "flex", alignItems: "center", gap: "6px" }}><Key size={16} /> Admin Portal Credentials</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12px", color: "#888" }}>Authorized Admin Account Email Address</label>
                <input type="email" className="input-dark" style={{ width: "100%", marginTop: "4px" }} value={settings.adminEmail} onChange={e => setSettings({ ...settings, adminEmail: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: "12px", color: "#888" }}>Authorized Protection System Key Password</label>
                <input type="text" className="input-dark" style={{ width: "100%", marginTop: "4px" }} value={settings.adminPass} onChange={e => setSettings({ ...settings, adminPass: e.target.value })} />
              </div>
            </div>
          </div>

          {/* Store Info Configuration Panel */}
          <div>
            <h4 style={{ fontSize: "16px", fontWeight: "bold", color: GOLD, marginBottom: "16px", display: "flex", alignItems: "center", gap: "6px" }}><Sliders size={16} /> Layout Context Settings</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12px", color: "#888" }}>Global Marquee Ticker Announcement Text</label>
                <input type="text" className="input-dark" style={{ width: "100%", marginTop: "4px" }} value={settings.announcement} onChange={e => setSettings({ ...settings, announcement: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: "12px", color: "#888" }}>Store Dispatch WhatsApp Destination Route ID</label>
                <input type="text" className="input-dark" style={{ width: "100%", marginTop: "4px" }} value={settings.waNum} onChange={e => setSettings({ ...settings, waNum: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: "12px", color: "#888" }}>Accredited Local Authority Trust Banner Line</label>
                <input type="text" className="input-dark" style={{ width: "100%", marginTop: "4px" }} value={settings.trustBadgeText} onChange={e => setSettings({ ...settings, trustBadgeText: e.target.value })} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RICH MODAL FORM ELEMENT FOR INDIVIDUAL PRODUCT UPDATES & IMAGE DROPS */}
      {showProductModal && editingProduct && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.85)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: "20px" }}>
          <div style={{ background: "#0B0B0B", border: "1px solid #333", borderRadius: "8px", width: "100%", maxWidth: "650px", maxHeight: "90vh", overflowY: "auto", padding: "28px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ fontSize: "20px", fontWeight: "bold", color: GOLD }}>{editingProduct.isNew ? "Create New Vault Catalog Entry" : "Modify Inventory Metrics"}</h3>
              <X size={20} style={{ cursor: "pointer" }} onClick={() => { setShowProductModal(false); setEditingProduct(null); }} />
            </div>

            <form onSubmit={saveProductForm} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Image Upload Area */}
              <div>
                <label style={{ fontSize: "12px", fontWeight: "bold", color: "#888", display: "block", marginBottom: "6px" }}>UPLOAD NATIVE PRODUCT IMAGES (MULTIPLE CHANNELS)</label>
                <div onClick={() => fileInputRef.current.click()} style={{ border: "2px dashed #444", borderRadius: "6px", padding: "24px", textAlign: "center", cursor: "pointer", background: "#111" }} className="interactive-btn">
                  <Upload size={24} style={{ color: GOLD, margin: "0 auto 8px auto" }} />
                  <span style={{ fontSize: "13px", color: "#AAA" }}>Click to choose or drag local imagery files from storage</span>
                  <input ref={fileInputRef} type="file" multiple accept="image/*" style={{ display: "none" }} onChange={handleMultipleImageUpload} />
                </div>

                {/* Local Storage Base64 Upload Previews Layout Grid */}
                {editingProduct.images && editingProduct.images.length > 0 && (
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "12px" }}>
                    {editingProduct.images.map((img, idx) => (
                      <div key={idx} style={{ width: "65px", height: "65px", position: "relative", border: "1px solid #333", borderRadius: "4px", overflow: "hidden" }}>
                        <img src={img} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <span onClick={() => removeImageFromEditing(idx)} style={{ position: "absolute", top: "2px", right: "2px", background: "#FF4D4D", color: "#000", borderRadius: "50%", width: "16px", height: "16px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: "bold", cursor: "pointer" }}>×</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <label style={{ fontSize: "12px", color: "#888" }}>Product Name *</label>
                  <input type="text" required className="input-dark" value={editingProduct.name} onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <label style={{ fontSize: "12px", color: "#888" }}>Urdu Denomination translation</label>
                  <input type="text" className="input-dark" style={{ textAlign: "right", dir: "rtl" }} value={editingProduct.nameUrdu} onChange={e => setEditingProduct({ ...editingProduct, nameUrdu: e.target.value })} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ fontSize: "12px", color: "#888" }}>Category</label>
                  <select className="input-dark" style={{ width: "100%", marginTop: "4px" }} value={editingProduct.category} onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })}>
                    <option>Bridal</option><option>Bangles</option><option>Rings</option><option>Bracelets</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "12px", color: "#888" }}>Gold Karat</label>
                  <select className="input-dark" style={{ width: "100%", marginTop: "4px" }} value={editingProduct.karat} onChange={e => setEditingProduct({ ...editingProduct, karat: e.target.value })}>
                    <option>24K</option><option>22K</option><option>21K</option><option>18K</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "12px", color: "#888" }}>Weight Count (Grams)</label>
                  <input type="text" className="input-dark" style={{ width: "100%", marginTop: "4px" }} value={editingProduct.weight} onChange={e => setEditingProduct({ ...editingProduct, weight: e.target.value })} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ fontSize: "12px", color: "#888" }}>Base Price (Rs) *</label>
                  <input type="number" required className="input-dark" value={editingProduct.price} onChange={e => setEditingProduct({ ...editingProduct, price: parseInt(e.target.value) || 0 })} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", color: "#888" }}>Promo Sale Price (Rs)</label>
                  <input type="number" className="input-dark" value={editingProduct.salePrice || ""} onChange={e => setEditingProduct({ ...editingProduct, salePrice: e.target.value ? parseInt(e.target.value) : "" })} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", color: "#888" }}>Stock Allocation</label>
                  <input type="number" className="input-dark" value={editingProduct.stock} onChange={e => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) || 0 })} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ fontSize: "12px", color: "#888" }}>Context Badges (e.g., Best Seller)</label>
                  <input type="text" className="input-dark" style={{ width: "100%" }} value={editingProduct.badge || ""} onChange={e => setEditingProduct({ ...editingProduct, badge: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", color: "#888" }}>Search Tags (Comma separated)</label>
                  <input type="text" className="input-dark" style={{ width: "100%" }} value={editingProduct.tags || ""} onChange={e => setEditingProduct({ ...editingProduct, tags: e.target.value })} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: "12px", color: "#888" }}>English Operational Description</label>
                <textarea className="input-dark" style={{ width: "100%", height: "60px", resize: "none" }} value={editingProduct.description} onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: "12px", color: "#888" }}>Urdu Detailed Description</label>
                <textarea className="input-dark" style={{ width: "100%", height: "60px", resize: "none", textAlign: "right", dir: "rtl" }} value={editingProduct.descUrdu} onChange={e => setEditingProduct({ ...editingProduct, descUrdu: e.target.value })} />
              </div>

              <button type="submit" style={{ background: GOLD, color: "#000", fontWeight: "bold", padding: "12px", borderRadius: "4px", border: "none", marginTop: "10px" }} className="interactive-btn">
                Commit Entry Validation Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── GLOBAL TRUST FOOTER PANEL ───────────────────────────────────────────────
function FooterSection({ navigateTo }) {
  const { settings } = useContext(AppContext);
  return (
    <footer style={{ borderTop: "1px solid #1A1A1A", background: "#050505", padding: "48px 24px 24px 24px", marginTop: "80px", color: "#888", fontSize: "14px" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "40px", marginBottom: "40px" }}>
        <div>
          <h4 style={{ color: "#FFF", fontWeight: "bold", marginBottom: "16px", fontSize: "16px" }}>ARIF JEWELLERS</h4>
          <p style={{ lineHeight: "1.6", fontSize: "13px" }}>Providing certified pure gold ornaments, heritage bridals, and premium customer assurance frameworks locally across Okara over decades.</p>
        </div>
        <div>
          <h4 style={{ color: "#FFF", fontWeight: "bold", marginBottom: "16px", fontSize: "16px" }}>Physical Store Outlet</h4>
          <p style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}><MapPin size={16} style={{ color: GOLD }} /> {settings.storeAddress}</p>
          <p style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", marginTop: "10px" }}><Phone size={16} style={{ color: GOLD }} /> +{settings.waNum}</p>
        </div>
        <div>
          <h4 style={{ color: "#FFF", fontWeight: "bold", marginBottom: "16px", fontSize: "16px" }}>Quick Routing Actions</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px" }}>
            <span className="interactive-btn" onClick={() => navigateTo("home")} style={{ cursor: "pointer" }}>Showcase Vault</span>
            <span className="interactive-btn" onClick={() => navigateTo("cart")} style={{ cursor: "pointer" }}>Shopping Cart</span>
            <span className="interactive-btn" onClick={() => navigateTo("admin")} style={{ cursor: "pointer" }}>Admin Portal Interface</span>
          </div>
        </div>
      </div>
      <div style={{ borderTop: "1px solid #111", paddingWith: "20px", paddingTop: "20px", textAlign: "center", fontSize: "12px", color: "#333" }}>
        © {new Date().getFullYear()} Arif Jewellers Inc. • Developed and Optimized via Standalone Frontend Logic.
      </div>
    </footer>
  );
}