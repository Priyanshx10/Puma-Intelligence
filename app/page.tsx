"use client";

import { useEffect, useMemo, useState } from "react";
import ShoppingAssistant from "@/components/ShoppingAssistant";
import AccountPanel from "@/components/AccountPanel";
import { productMedia } from "@/lib/product-media";

type Category = "All" | "Sportstyle" | "Running" | "Training";
type ProductImage = { src: string; label: string };
type DemoOrder = { reference: string; itemCount: number; total: number };
type Product = {
  id: string;
  name: string;
  family: string;
  category: Exclude<Category, "All">;
  price: number;
  image: string;
  imageSource: string;
  gallery: ProductImage[];
  color: string;
  description: string;
  sizes: string[];
  tag: string;
  material: string;
};
type CartLine = { productId: string; size: string; quantity: number };

const productGalleries: Record<string, ProductImage[]> = Object.fromEntries(
  Object.entries(productMedia).map(([id, media]) => [id, [{ src: media.src, label: "STOCK PHOTO" }]])
) as Record<string, ProductImage[]>;

const products: Product[] = [
  { id: "si-speedform-01", name: "Speedform Racer", family: "ARCHIVE / MOTORSPORT", category: "Sportstyle", price: 6499, image: productGalleries["si-speedform-01"][0].src, gallery: productGalleries["si-speedform-01"], imageSource: "https://www.pexels.com/photo/close-up-shot-of-gray-sneakers-on-white-background-5526492/", color: "Black / Signal Red", description: "A low-profile motorsport-inspired silhouette with a sleek upper, tonal detailing and an everyday-ready profile. Original fictional demo design.", sizes: ["7", "8", "9", "10", "11"], tag: "EDITOR'S PICK", material: "Sculpted synthetic upper" },
  { id: "si-court-02", name: "Court Classic 82", family: "TERRACE / HERITAGE", category: "Sportstyle", price: 5299, image: productGalleries["si-court-02"][0].src, gallery: productGalleries["si-court-02"], imageSource: "https://www.pexels.com/photo/sneakers-on-white-background-20298288/", color: "Warm White / Navy", description: "A clean court-inspired everyday sneaker with a soft neutral palette and a familiar heritage profile. Original fictional demo design.", sizes: ["6", "7", "8", "9", "10", "11"], tag: "HERITAGE FORM", material: "Soft-touch court upper" },
  { id: "si-nitro-03", name: "Velocity Form 4", family: "RUNNING / DAILY TRAINER", category: "Running", price: 8999, image: productGalleries["si-nitro-03"][0].src, gallery: productGalleries["si-nitro-03"], imageSource: "https://www.pexels.com/photo/pair-of-white-running-shoes-1670766/", color: "Charcoal / Signal Blue", description: "A cushioned daily trainer concept with engineered mesh, a sculpted midsole and contrast outsole accents. Original fictional demo design.", sizes: ["7", "8", "9", "10", "11", "12"], tag: "RUN READY", material: "Engineered mesh / foam" },
  { id: "si-track-04", name: "Track Lab Jacket", family: "TRAINING / LAYERING", category: "Training", price: 4599, image: productGalleries["si-track-04"][0].src, gallery: productGalleries["si-track-04"], imageSource: "https://www.pexels.com/photo/male-athlete-training-outdoors-in-sportswear-38675819/", color: "Black / Graphite", description: "A technical warm-up layer concept with a high collar, articulated panels and zip pockets. Original fictional demo design.", sizes: ["S", "M", "L", "XL", "XXL"], tag: "TRAINING LAYER", material: "Lightweight woven shell" },
  { id: "si-velocity-05", name: "Velocity Sculpt X", family: "RUNNING / ENERGY RETURN", category: "Running", price: 10999, image: productGalleries["si-velocity-05"][0].src, gallery: productGalleries["si-velocity-05"], imageSource: "https://www.pexels.com/photo/pair-of-sneakers-for-training-1456731/", color: "Carbon / Signal Red", description: "A futuristic road-running concept with a sculpted rocker profile, layered engineered mesh and a high-contrast stability frame.", sizes: ["7", "8", "9", "10", "11", "12"], tag: "NEW DIMENSION", material: "Engineered mesh / sculpted foam" },
  { id: "si-terra-06", name: "Terra Trail 2", family: "RUNNING / OFF-ROAD", category: "Running", price: 9499, image: productGalleries["si-terra-06"][0].src, gallery: productGalleries["si-terra-06"], imageSource: "https://www.pexels.com/photo/man-training-on-the-running-track-21923387/", color: "Moss / Sandstone", description: "A trail-ready concept built around a protective upper, grounded colour palette and a rugged multi-surface outsole.", sizes: ["7", "8", "9", "10", "11"], tag: "TRAIL SERIES", material: "Ripstop-inspired textile" },
  { id: "si-courtline-07", name: "Courtline 88", family: "SPORTSTYLE / COURT", category: "Sportstyle", price: 5799, image: productGalleries["si-courtline-07"][0].src, gallery: productGalleries["si-courtline-07"], imageSource: "https://www.pexels.com/photo/sneakers-on-white-background-20298290/", color: "Ivory / Deep Navy", description: "A refined court silhouette with warm neutral panels, clean lines and a contrast heel detail for everyday rotation.", sizes: ["6", "7", "8", "9", "10", "11"], tag: "COURT ESSENTIAL", material: "Synthetic leather concept" },
  { id: "si-metro-08", name: "Metro Suede LX", family: "SPORTSTYLE / CITY", category: "Sportstyle", price: 6999, image: productGalleries["si-metro-08"][0].src, gallery: productGalleries["si-metro-08"], imageSource: "https://www.pexels.com/photo/designer-sneakers-in-studio-18155789/", color: "Warm Taupe / Forest", description: "A city-ready low profile with a suede-inspired finish, tonal layers and a restrained heritage colour story.", sizes: ["6", "7", "8", "9", "10", "11"], tag: "CITY UNIFORM", material: "Suede-inspired upper" },
  { id: "si-aero-09", name: "Aero Knit Pro", family: "RUNNING / LIGHTWEIGHT", category: "Running", price: 8299, image: productGalleries["si-aero-09"][0].src, gallery: productGalleries["si-aero-09"], imageSource: "https://www.pexels.com/photo/close-up-of-a-shoe-26902743/", color: "Graphite / Volt", description: "A breathable lightweight trainer concept with a precision-knit upper, responsive cushioning and vivid trail-inspired accents.", sizes: ["7", "8", "9", "10", "11", "12"], tag: "LIGHT ON FEET", material: "Technical knit / foam" },
  { id: "si-tee-10", name: "Studio Training Tee", family: "TRAINING / ESSENTIALS", category: "Training", price: 1899, image: productGalleries["si-tee-10"][0].src, gallery: productGalleries["si-tee-10"], imageSource: "https://www.pexels.com/photo/woman-in-black-tank-top-looking-at-the-camera-5896063/", color: "Black / Ember", description: "A clean training layer concept with a relaxed athletic cut and subtle contrast detailing for everyday sessions.", sizes: ["S", "M", "L", "XL", "XXL"], tag: "DAILY ROTATION", material: "Soft performance jersey" },
  { id: "si-hoodie-11", name: "Motion Zip Hoodie", family: "TRAINING / WARM-UP", category: "Training", price: 3999, image: productGalleries["si-hoodie-11"][0].src, gallery: productGalleries["si-hoodie-11"], imageSource: "https://www.pexels.com/photo/muscular-man-in-sportswear-20400652/", color: "Slate / Chalk", description: "A layered zip hoodie concept with dimensional panel work, an adjustable hood and a structured warm-up silhouette.", sizes: ["S", "M", "L", "XL", "XXL"], tag: "LAYER UP", material: "Brushed knit concept" },
  { id: "si-pant-12", name: "Warm-Up Track Pant", family: "TRAINING / MOVEMENT", category: "Training", price: 3299, image: productGalleries["si-pant-12"][0].src, gallery: productGalleries["si-pant-12"], imageSource: "https://www.pexels.com/photo/activewear-woman-outdoors-in-workout-gear-29242373/", color: "Black / Graphite", description: "A streamlined track-pant concept with articulated seams, a tapered shape and versatile training-to-street styling.", sizes: ["S", "M", "L", "XL", "XXL"], tag: "MOVEMENT FIT", material: "Lightweight stretch weave" },
];

const imageFallbacks: Record<string, string> = {
  "si-speedform-01": "/products/speedform-racer.svg",
  "si-court-02": "/products/court-classic.svg",
  "si-nitro-03": "/products/nitro-runner.svg",
  "si-track-04": "/products/track-jacket.svg",
  "si-velocity-05": "/products/velocity-sculpt.svg",
  "si-terra-06": "/products/terra-trail.svg",
  "si-courtline-07": "/products/courtline-88.svg",
  "si-metro-08": "/products/metro-suede.svg",
  "si-aero-09": "/products/aero-knit.svg",
  "si-tee-10": "/products/studio-tee.svg",
  "si-hoodie-11": "/products/motion-hoodie.svg",
  "si-pant-12": "/products/warmup-pant.svg",
};

const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

function SearchIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.7"/><path d="m16 16 4.5 4.5"/></svg>;
}
function BagIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>;
}
function ArrowIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M6 4h10v10"/></svg>;
}

export default function Home() {
  const [category, setCategory] = useState<Category>("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [selected, setSelected] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState("9");
    const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [demoOrder, setDemoOrder] = useState<DemoOrder | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("puma-intelligence-demo-cart");
      if (stored) setCart(JSON.parse(stored) as CartLine[]);
    } catch {
      localStorage.removeItem("puma-intelligence-demo-cart");
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("puma-intelligence-demo-cart", JSON.stringify(cart));
    } catch {
      // The storefront remains usable when browser storage is unavailable.
    }
  }, [cart]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelected(null);
        setCartOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);



  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const result = products.filter((product) => {
      const categoryMatch = category === "All" || product.category === category;
      const queryMatch = !normalized || [product.name, product.family, product.category, product.color, product.material].some((value) => value.toLowerCase().includes(normalized));
      return categoryMatch && queryMatch;
    });
    if (sort === "price-low") return [...result].sort((a, b) => a.price - b.price);
    if (sort === "price-high") return [...result].sort((a, b) => b.price - a.price);
    return result;
  }, [category, query, sort]);

  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cart.reduce((sum, line) => sum + (products.find((product) => product.id === line.productId)?.price ?? 0) * line.quantity, 0);

  function addToBag(product: Product, size: string) {
    setCart((current) => {
      const found = current.find((line) => line.productId === product.id && line.size === size);
      return found
        ? current.map((line) => line === found ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { productId: product.id, size, quantity: 1 }];
    });
    setSelected(null);
    setCheckoutOpen(false);
    setDemoOrder(null);
    setCartOpen(true);
    setNotice(product.name + " added to your demo bag");
    window.setTimeout(() => setNotice(""), 2400);
  }

  function changeQuantity(productId: string, size: string, delta: number) {
    setCart((current) => current.map((line) =>
      line.productId === productId && line.size === size ? { ...line, quantity: Math.max(0, line.quantity + delta) } : line
    ).filter((line) => line.quantity > 0));
  }

  function removeFromBag(productId: string, size: string) {
    setCart((current) => current.filter((line) => !(line.productId === productId && line.size === size)));
  }

  function openProduct(product: Product) {
    setSelected(product);
    setSelectedSize(product.sizes.includes("9") ? "9" : product.sizes[0]);
  }

  function placeDemoOrder() {
    if (!cart.length) return;
    setDemoOrder({
      reference: "PI-" + Date.now().toString(36).toUpperCase(),
      itemCount: cartCount,
      total: cartTotal,
    });
    setCart([]);
    setCheckoutOpen(false);
  }

  return (
    <main>
      <div className="topline"><span className="topline-dot" /> INDEPENDENT PORTFOLIO DEMO <span>•</span> 12 FICTIONAL PRODUCTS <span>•</span> SYNTHETIC DATA ONLY</div>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="PUMA Intelligence home">PUMA<span>INTELLIGENCE / STUDIO</span></a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="active" href="#collection">NEW / FEATURED</a>
          <a href="#collection" onClick={() => setCategory("Sportstyle")}>SPORTSTYLE</a>
          <a href="#collection" onClick={() => setCategory("Running")}>RUNNING</a>
          <a href="#collection" onClick={() => setCategory("Training")}>TRAINING</a>
        </nav>
        <div className="header-actions">
          <AccountPanel />
          <button className="icon-button" aria-label="Focus product search" onClick={() => document.getElementById("product-search")?.focus()}><SearchIcon /></button>
          <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={`Open bag with ${cartCount} items`}><BagIcon /><span>BAG</span><b>{cartCount}</b></button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-mark" /> SPORTSTYLE MEETS PERFORMANCE / VOL. 02</p>
          <h1>FORM THAT<br /><em>FEELS FAST.</em></h1>
          <p className="hero-subtitle">A new perspective on movement. Explore dimensional product concepts, technical layers and everyday icons from the expanded Stride edit.</p>
          <a className="primary-cta" href="#collection">DISCOVER THE 12-PIECE EDIT <ArrowIcon /></a>
          <div className="hero-index"><strong>02</strong><span> / 12 — OBJECTS IN MOTION</span></div>
        </div>
        <div className="hero-art">
          <div className="hero-art-grid" />
          <div className="hero-stamp">ENGINEERED<br />TO MOVE<br /><span>OBJECT / 001</span></div>
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <img className="hero-shoe" src="https://images.pexels.com/photos/5526492/pexels-photo-5526492.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Grey athletic sneakers photographed on a clean white background; Pexels stock image" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/products/hero-lab.svg"; }} fetchPriority="high" />
          <div className="hero-art-caption"><a href="https://www.pexels.com/photo/close-up-shot-of-gray-sneakers-on-white-background-5526492/" target="_blank" rel="noopener noreferrer"><span>PHOTO BY AKANKSHA JAIN / PEXELS ↗</span></a><span>RUN / MOVE / REPEAT</span></div>
          <div className="hero-side-label">FORM / FUNCTION / FUTURE</div>
        </div>
        <div className="hero-bottom-note"><span>DESIGNED AS A DIGITAL OBJECT</span><span>01 — 12</span></div>
      </section>

      <section className="ticker"><span>DESIGNED TO MOVE</span><i>✳</i><span>SPORTSTYLE / PERFORMANCE</span><i>✳</i><span>THE NEXT FORM</span><i>✳</i><span>DESIGNED TO MOVE</span></section>

      <section className="collection-section" id="collection">
        <div className="section-heading">
          <div><p className="eyebrow">THE STRIDE EDIT / 002</p><h2>OBJECTS OF<br /><span>MOTION.</span></h2></div>
          <div className="section-side"><p className="section-intro">Twelve fictional sample concepts illustrated with free-to-use Pexels stock photography. Photos are illustrative references, not exact product images or official PUMA merchandise.</p><div className="section-counter"><strong>12</strong><span>ORIGINAL<br />CONCEPTS</span></div></div>
        </div>
        <div className="catalog-toolbar">
          <div className="filters" aria-label="Filter by category">
            {(["All", "Sportstyle", "Running", "Training"] as Category[]).map((item) => (
              <button key={item} className={category === item ? "filter active" : "filter"} onClick={() => setCategory(item)}>{item === "All" ? "ALL OBJECTS" : item.toUpperCase()}</button>
            ))}
          </div>
          <div className="catalog-tools">
            <label className="search-box"><SearchIcon /><input id="product-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search objects, materials..." /></label>
            <select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="featured">FEATURED</option><option value="price-low">PRICE: LOW TO HIGH</option><option value="price-high">PRICE: HIGH TO LOW</option>
            </select>
          </div>
        </div>
        <div className="product-count"><span>SHOWING {visibleProducts.length.toString().padStart(2, "0")} / {products.length.toString().padStart(2, "0")} OBJECTS</span><span>DEMO CATALOGUE / INR</span></div>
        {visibleProducts.length ? (
          <div className="product-grid">
            {visibleProducts.map((product, index) => (
              <article className="product-card" key={product.id}>
                <button className="product-image-wrap" onClick={() => openProduct(product)} aria-label={`View ${product.name}`}>
                  <span className="product-light" />
                  <span className="product-tag">{product.tag}</span><span className="photo-credit">PEXELS STOCK PHOTO</span>
                  <img className="product-3d" src={product.image} alt={productMedia[product.id]?.alt ?? (`Illustrative stock photograph for fictional ${product.name}`)} loading={index > 3 ? "lazy" : "eager"} decoding="async" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = imageFallbacks[product.id]; }} />
                  <span className="quick-view">EXPLORE OBJECT <b><ArrowIcon /></b></span>
                  <span className="product-index">{String(index + 1).padStart(2, "0")} / {String(visibleProducts.length).padStart(2, "0")}</span>
                </button>
                <div className="product-meta"><div><p className="product-family">{product.family}</p><h3>{product.name}</h3><p className="product-color">{product.color}</p></div><strong>{money(product.price)}</strong></div>
                <div className="product-foot"><span>{product.category.toUpperCase()} / CONCEPT</span><button onClick={() => openProduct(product)}>SELECT SIZE <b>＋</b></button></div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state"><h3>NO OBJECTS FOUND.</h3><p>Try another search or reset the category filters.</p><button className="text-button" onClick={() => { setQuery(""); setCategory("All"); }}>RESET FILTERS ↗</button></div>
        )}
      </section>

      <section className="studio-banner">
        <div className="studio-banner-visual"><img src="https://images.pexels.com/photos/20298288/pexels-photo-20298288.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="Brown and white casual sneakers photographed on a white background; Pexels stock image" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/products/velocity-sculpt.svg"; }} /><a href="https://www.pexels.com/photo/sneakers-on-white-background-20298288/" target="_blank" rel="noopener noreferrer"><span>PHOTO BY SOLE HEAVEN / PEXELS ↗</span></a></div>
        <div className="studio-banner-copy"><p className="eyebrow">THE OBJECT LAB / 001</p><h2>DESIGN<br />IN EVERY<br /><em>DIMENSION.</em></h2><p>Licensed stock photography gives each fictional concept a visual reference. Product specifications, names and prices are synthetic and are not official PUMA merchandise.</p><a href="#collection">EXPLORE THE EDIT <ArrowIcon /></a></div>
      </section>

      <section className="manifesto">
        <div className="manifesto-number">[ SI / 002 ]</div>
        <div><p className="eyebrow">A NEW POINT OF VIEW</p><h2>FORM.<br />FUNCTION.<br /><span>FORWARD.</span></h2></div>
        <p className="manifesto-copy">PUMA Intelligence is an independent portfolio prototype exploring how a premium sportswear storefront can connect product discovery with the systems behind modern retail. All products, data and transactions shown here are illustrative.</p>
      </section>

      <footer className="footer">
        <div className="footer-brand"><a className="wordmark" href="#top">PUMA<span>INTELLIGENCE / STUDIO</span></a><p>INDEPENDENT PORTFOLIO DEMO / V0.3</p></div>
        <p className="footer-note">Not affiliated with, endorsed by, or an official system of PUMA SE. Product names, descriptions, prices, customers and inventory are fictional. Illustrative product and lifestyle photos are sourced from Pexels under the Pexels License; they do not depict official PUMA products or imply endorsement. See each product for its photographer and source.</p>
        <a className="back-top" href="#top">BACK TO TOP ↑</a>
      </footer>

      <div className="demo-ribbon">SAMPLE DATA — NO REAL CHECKOUT</div>

      {selected && (
        <div className="overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button className="close-button" aria-label="Close product details" onClick={() => setSelected(null)}>×</button>
            <div className="modal-media">
              <div className="gallery-heading">
                <span>ILLUSTRATIVE STOCK PHOTOGRAPHY</span>
                <span>01 / 01</span>
              </div>
              <div className="modal-image" aria-label={"Illustrative stock photograph for " + selected.name}>
                <img
                  src={selected.gallery[0]?.src ?? selected.image}
                  alt={productMedia[selected.id]?.alt ?? ("Illustrative stock photograph for " + selected.name)}
                  draggable={false}
                  onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = imageFallbacks[selected.id]; }}
                />
              </div>
              <p className="gallery-footnote">ILLUSTRATIVE STOCK PHOTO · NOT AN OFFICIAL PUMA PRODUCT IMAGE</p>
            </div>
            <div className="modal-info"><p className="eyebrow">{selected.family}</p><h2 id="modal-title">{selected.name}</h2><p className="modal-price">{money(selected.price)}</p><p className="modal-description">{selected.description}</p>
              <div className="spec-row"><span>MATERIAL STUDY</span><strong>{selected.material}</strong></div>
              <div className="size-heading"><span>SELECT SIZE</span><small>DEMO SIZE RUN</small></div>
              <div className="size-grid">{selected.sizes.map((size) => <button key={size} className={selectedSize === size ? "size-option selected" : "size-option"} onClick={() => setSelectedSize(size)}>{size}</button>)}</div>
              <button className="add-button" onClick={() => addToBag(selected, selectedSize)}>ADD TO DEMO BAG <ArrowIcon /></button>
              <p className="demo-note">FICTIONAL DEMO ITEM / SYNTHETIC INVENTORY / STOCK PHOTO</p><a className="image-source-link" href={selected.imageSource} target="_blank" rel="noopener noreferrer">PHOTO BY {productMedia[selected.id]?.photographer ?? "PEXELS CONTRIBUTOR"} · VIEW SOURCE ↗</a>
            </div>
          </section>
        </div>
      )}

      {cartOpen && (
        <div className="overlay cart-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="drawer-head"><div><p className="eyebrow">YOUR SELECTION</p><h2 id="cart-title">THE BAG <span>({cartCount})</span></h2></div><button className="close-button" aria-label="Close bag" onClick={() => setCartOpen(false)}>×</button></div>
            {demoOrder ? (
              <div className="order-success">
                <div className="order-success-mark">✓</div>
                <p className="eyebrow">DEMO ORDER CONFIRMED</p>
                <h3>THANK YOU.<br /><span>YOU'RE ALL SET.</span></h3>
                <p className="order-success-copy">Your sample order has been created locally for this portfolio demo. No payment, shipment or real-world order was submitted.</p>
                <div className="order-reference"><span>REFERENCE</span><strong>{demoOrder.reference}</strong></div>
                <div className="order-reference-row"><span>{demoOrder.itemCount} ITEMS</span><strong>{money(demoOrder.total)}</strong></div>
                <button className="add-button" onClick={() => { setDemoOrder(null); setCartOpen(false); }}>CONTINUE SHOPPING <ArrowIcon /></button>
              </div>
            ) : checkoutOpen ? (
              <div className="checkout-review">
                <button type="button" className="back-to-bag" onClick={() => setCheckoutOpen(false)}>← BACK TO BAG</button>
                <p className="eyebrow">STEP 02 / ORDER REVIEW</p>
                <h3>REVIEW<br /><span>YOUR ORDER.</span></h3>
                <div className="checkout-lines">
                  {cart.map((line) => {
                    const product = products.find((item) => item.id === line.productId);
                    if (!product) return null;
                    return <div className="checkout-line" key={line.productId + "-" + line.size}>
                      <span>{product.name}<small>SIZE {line.size} · QTY {line.quantity}</small></span>
                      <strong>{money(product.price * line.quantity)}</strong>
                    </div>;
                  })}
                </div>
                <div className="checkout-total"><span>DEMO SUBTOTAL</span><strong>{money(cartTotal)}</strong></div>
                <div className="demo-payment-note"><strong>DEMO CHECKOUT ONLY</strong><p>No payment details are requested. This action creates a local confirmation only; it does not charge a card, reserve stock or arrange shipping.</p></div>
                <button className="add-button" onClick={placeDemoOrder}>PLACE DEMO ORDER <ArrowIcon /></button>
                <p className="checkout-disclaimer">ILLUSTRATIVE FLOW · NO REAL TRANSACTION</p>
              </div>
            ) : cart.length ? (
              <>
                <div className="cart-lines">{cart.map((line) => {
                  const product = products.find((item) => item.id === line.productId);
                  if (!product) return null;
                  return <div className="cart-line" key={line.productId + "-" + line.size}>
                    <img src={product.gallery[0]?.src ?? product.image} alt={product.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = imageFallbacks[product.id]; }} />
                    <div className="cart-line-info">
                      <strong>{product.name}</strong>
                      <span>SIZE {line.size} / {product.category.toUpperCase()}</span>
                      <b>{money(product.price)}</b>
                      <div className="quantity-control">
                        <button aria-label="Decrease quantity" onClick={() => changeQuantity(line.productId, line.size, -1)}>−</button>
                        <span>{line.quantity}</span>
                        <button aria-label="Increase quantity" onClick={() => changeQuantity(line.productId, line.size, 1)}>＋</button>
                      </div>
                    </div>
                    <div className="cart-line-actions">
                      <b>{money(product.price * line.quantity)}</b>
                      <button type="button" className="remove-line" onClick={() => removeFromBag(line.productId, line.size)}>REMOVE</button>
                    </div>
                  </div>;
                })}</div>
                <div className="cart-summary">
                  <div><span>SUBTOTAL / DEMO</span><strong>{money(cartTotal)}</strong></div>
                  <p>Shipping and taxes are not calculated in this demo.</p>
                  <button className="add-button" onClick={() => setCheckoutOpen(true)}>CONTINUE TO CHECKOUT <ArrowIcon /></button>
                  <button className="continue-shopping" onClick={() => setCartOpen(false)}>CONTINUE SHOPPING</button>
                  <button className="clear-cart" onClick={() => setCart([])}>CLEAR BAG</button>
                </div>
              </>
            ) : <div className="cart-empty"><div className="empty-bag"><BagIcon /></div><h3>YOUR BAG IS EMPTY.</h3><p>Explore the expanded edit and find your next form.</p><button className="add-button" onClick={() => { setCartOpen(false); setCheckoutOpen(false); }}>EXPLORE COLLECTION <ArrowIcon /></button></div>}
          </aside>
        </div>
      )}
      <ShoppingAssistant />
      {notice && <div className="toast" role="status">{notice}</div>}
    </main>
  );
}
