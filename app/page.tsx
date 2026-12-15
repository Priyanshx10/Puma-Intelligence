"use client";

import { useEffect, useMemo, useState } from "react";

type Category = "All" | "Sportstyle" | "Running" | "Training";
type Product = {
  id: string;
  name: string;
  family: string;
  category: Exclude<Category, "All">;
  price: number;
  image: string;
  imageSource: string;
  color: string;
  description: string;
  sizes: string[];
  tag: string;
  material: string;
};
type CartLine = { productId: string; size: string; quantity: number };

const products: Product[] = [
  { id: "si-speedform-01", name: "Speedform Racer", family: "ARCHIVE / MOTORSPORT", category: "Sportstyle", price: 6499, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_2000%2Ch_2000/global/406329/01/sv01/fnd/IND/fmt/png/Speedcat-Sneakers", imageSource: "https://in.puma.com/in/en/pd/speedcat-sneakers/406329", color: "Black / Signal Red", description: "A low-profile motorsport-inspired silhouette with a sleek upper, tonal detailing and an everyday-ready profile. Original fictional demo design.", sizes: ["7", "8", "9", "10", "11"], tag: "EDITOR'S PICK", material: "Sculpted synthetic upper" },
  { id: "si-court-02", name: "Court Classic 82", family: "TERRACE / HERITAGE", category: "Sportstyle", price: 5299, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_2000%2Ch_2000/global/402692/01/sv01/fnd/IND/fmt/png/Palermo-Sneakers", imageSource: "https://in.puma.com/in/en/pd/palermo-sneakers/402692", color: "Warm White / Navy", description: "A clean court-inspired everyday sneaker with a soft neutral palette and a familiar heritage profile. Original fictional demo design.", sizes: ["6", "7", "8", "9", "10", "11"], tag: "HERITAGE FORM", material: "Soft-touch court upper" },
  { id: "si-nitro-03", name: "Velocity Form 4", family: "RUNNING / DAILY TRAINER", category: "Running", price: 8999, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa/global/377748/19/fnd/UKR/w/1000/h/1000/fmt/png", imageSource: "https://in.puma.com/in/en/pd/velocity-nitro-3-mens-running-shoes/377748", color: "Charcoal / Signal Blue", description: "A cushioned daily trainer concept with engineered mesh, a sculpted midsole and contrast outsole accents. Original fictional demo design.", sizes: ["7", "8", "9", "10", "11", "12"], tag: "RUN READY", material: "Engineered mesh / foam" },
  { id: "si-track-04", name: "Track Lab Jacket", family: "TRAINING / LAYERING", category: "Training", price: 4599, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_2000%2Ch_2000/global/527717/01/mod01/fnd/IND/fmt/png/CLOUDSPUN-Full-Zip-Men%27s-Training-Jacket", imageSource: "https://in.puma.com/in/en/pd/cloudspun-full-zip-mens-training-jacket/527717", color: "Black / Graphite", description: "A technical warm-up layer concept with a high collar, articulated panels and zip pockets. Original fictional demo design.", sizes: ["S", "M", "L", "XL", "XXL"], tag: "TRAINING LAYER", material: "Lightweight woven shell" },
  { id: "si-velocity-05", name: "Velocity Sculpt X", family: "RUNNING / ENERGY RETURN", category: "Running", price: 10999, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_2000%2Ch_2000/global/311046/01/sv01/fnd/IND/fmt/png/Magnify-NITRO%E2%84%A2-3-Men%27s-Running-Shoes", imageSource: "https://in.puma.com/in/en/pd/magnify-nitro-3-high-cushion-performance-mens-running-shoes/311046", color: "Carbon / Signal Red", description: "A futuristic road-running concept with a sculpted rocker profile, layered engineered mesh and a high-contrast stability frame.", sizes: ["7", "8", "9", "10", "11", "12"], tag: "NEW DIMENSION", material: "Engineered mesh / sculpted foam" },
  { id: "si-terra-06", name: "Terra Trail 2", family: "RUNNING / OFF-ROAD", category: "Running", price: 9499, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa/global/313488/05/sv01/fnd/ZAF/w/600/h/600/fmt/png", imageSource: "https://za.puma.com/men/shoes/running", color: "Moss / Sandstone", description: "A trail-ready concept built around a protective upper, grounded colour palette and a rugged multi-surface outsole.", sizes: ["7", "8", "9", "10", "11"], tag: "TRAIL SERIES", material: "Ripstop-inspired textile" },
  { id: "si-courtline-07", name: "Courtline 88", family: "SPORTSTYLE / COURT", category: "Sportstyle", price: 5799, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_2000%2Ch_2000/global/399844/01/sv01/fnd/IND/fmt/png/Court-Shatter-Low-Sneakers", imageSource: "https://in.puma.com/in/en/pd/court-shatter-low-sneakers/399844", color: "Ivory / Deep Navy", description: "A refined court silhouette with warm neutral panels, clean lines and a contrast heel detail for everyday rotation.", sizes: ["6", "7", "8", "9", "10", "11"], tag: "COURT ESSENTIAL", material: "Synthetic leather concept" },
  { id: "si-metro-08", name: "Metro Suede LX", family: "SPORTSTYLE / CITY", category: "Sportstyle", price: 6999, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_2000%2Ch_2000/global/399781/01/sv01/fnd/IND/fmt/png/Suede-Classic-Sneakers", imageSource: "https://in.puma.com/in/en/pd/suede-classic-sneakers/399781", color: "Warm Taupe / Forest", description: "A city-ready low profile with a suede-inspired finish, tonal layers and a restrained heritage colour story.", sizes: ["6", "7", "8", "9", "10", "11"], tag: "CITY UNIFORM", material: "Suede-inspired upper" },
  { id: "si-aero-09", name: "Aero Knit Pro", family: "RUNNING / LIGHTWEIGHT", category: "Running", price: 8299, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa/global/310109/14/fnd/UKR/w/1000/h/1000/fmt/png", imageSource: "https://ua.puma.com/ru/foreverrun-nitro-2-running-shoes-men-310109-14.html", color: "Graphite / Volt", description: "A breathable lightweight trainer concept with a precision-knit upper, responsive cushioning and vivid trail-inspired accents.", sizes: ["7", "8", "9", "10", "11", "12"], tag: "LIGHT ON FEET", material: "Technical knit / foam" },
  { id: "si-tee-10", name: "Studio Training Tee", family: "TRAINING / ESSENTIALS", category: "Training", price: 1899, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_2000%2Ch_2000/global/524916/01/fnd/IND/fmt/png/Train-All-Day-Men%27s-Training-T-shirt", imageSource: "https://in.puma.com/in/en/pd/train-all-day-mens-training-t-shirt/524916", color: "Black / Ember", description: "A clean training layer concept with a relaxed athletic cut and subtle contrast detailing for everyday sessions.", sizes: ["S", "M", "L", "XL", "XXL"], tag: "DAILY ROTATION", material: "Soft performance jersey" },
  { id: "si-hoodie-11", name: "Motion Zip Hoodie", family: "TRAINING / WARM-UP", category: "Training", price: 3999, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_2000%2Ch_2000/global/852587/06/mod01/fnd/IND/fmt/png/Evostripe-Full-Zip-Men%27s-Hoodie", imageSource: "https://in.puma.com/in/en/pd/evostripe-full-zip-mens-hoodie/852587", color: "Slate / Chalk", description: "A layered zip hoodie concept with dimensional panel work, an adjustable hood and a structured warm-up silhouette.", sizes: ["S", "M", "L", "XL", "XXL"], tag: "LAYER UP", material: "Brushed knit concept" },
  { id: "si-pant-12", name: "Warm-Up Track Pant", family: "TRAINING / MOVEMENT", category: "Training", price: 3299, image: "https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_600%2Ch_600/global/598136/01/fnd/IND/fmt/png/Knitted-Men%27s-Track-Pants", imageSource: "https://in.puma.com/in/en/pd/knitted-mens-track-pants/598136", color: "Black / Graphite", description: "A streamlined track-pant concept with articulated seams, a tapered shape and versatile training-to-street styling.", sizes: ["S", "M", "L", "XL", "XXL"], tag: "MOVEMENT FIT", material: "Lightweight stretch weave" },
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
    setCartOpen(true);
    setNotice(`${product.name} added to your demo bag`);
    window.setTimeout(() => setNotice(""), 2400);
  }

  function changeQuantity(productId: string, size: string, delta: number) {
    setCart((current) => current.map((line) =>
      line.productId === productId && line.size === size ? { ...line, quantity: Math.max(0, line.quantity + delta) } : line
    ).filter((line) => line.quantity > 0));
  }

  function openProduct(product: Product) {
    setSelected(product);
    setSelectedSize(product.sizes.includes("9") ? "9" : product.sizes[0]);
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
          <img className="hero-shoe" src="https://cdn.sanity.io/images/qa41whrn/prod/cfe1b18f37e66e717defa4cdf376e6af05a7a933-4480x4480.jpg?w=1600&auto=format" alt="PUMA Velocity NITRO 3 running shoe photographed in a dark studio; used as product-photo reference in this independent demo" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/products/hero-lab.svg"; }} fetchPriority="high" />
          <div className="hero-art-caption"><span>PHOTO REF / 001</span><span>PUMA VELOCITY NITRO 3</span></div>
          <div className="hero-side-label">FORM / FUNCTION / FUTURE</div>
        </div>
        <div className="hero-bottom-note"><span>DESIGNED AS A DIGITAL OBJECT</span><span>01 — 12</span></div>
      </section>

      <section className="ticker"><span>DESIGNED TO MOVE</span><i>✳</i><span>SPORTSTYLE / PERFORMANCE</span><i>✳</i><span>THE NEXT FORM</span><i>✳</i><span>DESIGNED TO MOVE</span></section>

      <section className="collection-section" id="collection">
        <div className="section-heading">
          <div><p className="eyebrow">THE STRIDE EDIT / 002</p><h2>OBJECTS OF<br /><span>MOTION.</span></h2></div>
          <div className="section-side"><p className="section-intro">Twelve fictional sample concepts shown with genuine PUMA product photography as visual references. Product names, descriptions, prices and demo inventory remain synthetic.</p><div className="section-counter"><strong>12</strong><span>ORIGINAL<br />CONCEPTS</span></div></div>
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
                  <span className="product-tag">{product.tag}</span><span className="photo-credit">PUMA PHOTO REF</span>
                  <img className="product-3d" src={product.image} alt={`PUMA product photograph used as a visual reference for fictional ${product.name}`} loading={index > 3 ? "lazy" : "eager"} decoding="async" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = imageFallbacks[product.id]; }} />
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
        <div className="studio-banner-visual"><img src="https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_2000%2Ch_2000/global/311046/01/sv01/fnd/IND/fmt/png/Magnify-NITRO%E2%84%A2-3-Men%27s-Running-Shoes" alt="PUMA Magnify NITRO 3 running shoe product photograph" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/products/velocity-sculpt.svg"; }} /><span>PUMA PRODUCT PHOTO / 02</span></div>
        <div className="studio-banner-copy"><p className="eyebrow">THE OBJECT LAB / 001</p><h2>DESIGN<br />IN EVERY<br /><em>DIMENSION.</em></h2><p>Genuine product photography gives each fictional concept a tangible visual reference. Open a product to visit the original PUMA listing used for its image.</p><a href="#collection">EXPLORE THE EDIT <ArrowIcon /></a></div>
      </section>

      <section className="manifesto">
        <div className="manifesto-number">[ SI / 002 ]</div>
        <div><p className="eyebrow">A NEW POINT OF VIEW</p><h2>FORM.<br />FUNCTION.<br /><span>FORWARD.</span></h2></div>
        <p className="manifesto-copy">PUMA Intelligence is an independent portfolio prototype exploring how a premium sportswear storefront can connect product discovery with the systems behind modern retail. All products, data and transactions shown here are illustrative.</p>
      </section>

      <footer className="footer">
        <div className="footer-brand"><a className="wordmark" href="#top">PUMA<span>INTELLIGENCE / STUDIO</span></a><p>INDEPENDENT PORTFOLIO DEMO / V0.2</p></div>
        <p className="footer-note">Not affiliated with, endorsed by, or an official system of PUMA SE. Product names, descriptions, prices, customers and inventory are fictional. Product photographs are loaded from PUMA-hosted public image URLs and remain the property of their respective rights holders.</p>
        <a className="back-top" href="#top">BACK TO TOP ↑</a>
      </footer>

      <div className="demo-ribbon">SAMPLE DATA — NO REAL CHECKOUT</div>

      {selected && (
        <div className="overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button className="close-button" aria-label="Close product details" onClick={() => setSelected(null)}>×</button>
            <div className="modal-image"><img src={selected.image} alt={`PUMA product photo reference for ${selected.name}`} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = imageFallbacks[selected.id]; }} /></div>
            <div className="modal-info"><p className="eyebrow">{selected.family}</p><h2 id="modal-title">{selected.name}</h2><p className="modal-price">{money(selected.price)}</p><p className="modal-description">{selected.description}</p>
              <div className="spec-row"><span>MATERIAL STUDY</span><strong>{selected.material}</strong></div>
              <div className="size-heading"><span>SELECT SIZE</span><small>DEMO SIZE RUN</small></div>
              <div className="size-grid">{selected.sizes.map((size) => <button key={size} className={selectedSize === size ? "size-option selected" : "size-option"} onClick={() => setSelectedSize(size)}>{size}</button>)}</div>
              <button className="add-button" onClick={() => addToBag(selected, selectedSize)}>ADD TO DEMO BAG <ArrowIcon /></button>
              <p className="demo-note">FICTIONAL DEMO ITEM / SYNTHETIC INVENTORY / PUMA PHOTO REFERENCE</p><a className="image-source-link" href={selected.imageSource} target="_blank" rel="noreferrer">VIEW ORIGINAL PUMA PRODUCT PAGE ↗</a>
            </div>
          </section>
        </div>
      )}

      {cartOpen && (
        <div className="overlay cart-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="drawer-head"><div><p className="eyebrow">YOUR SELECTION</p><h2 id="cart-title">THE BAG <span>({cartCount})</span></h2></div><button className="close-button" aria-label="Close bag" onClick={() => setCartOpen(false)}>×</button></div>
            {cart.length ? (
              <>
                <div className="cart-lines">{cart.map((line) => {
                  const product = products.find((item) => item.id === line.productId);
                  if (!product) return null;
                  return <div className="cart-line" key={`${line.productId}-${line.size}`}><img src={product.image} alt="" /><div className="cart-line-info"><strong>{product.name}</strong><span>SIZE {line.size} / {product.category.toUpperCase()}</span><b>{money(product.price)}</b><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => changeQuantity(line.productId, line.size, -1)}>−</button><span>{line.quantity}</span><button aria-label="Increase quantity" onClick={() => changeQuantity(line.productId, line.size, 1)}>＋</button></div></div><b>{money(product.price * line.quantity)}</b></div>;
                })}</div>
                <div className="cart-summary"><div><span>SUBTOTAL / DEMO</span><strong>{money(cartTotal)}</strong></div><p>Shipping and taxes are not calculated in this demo.</p><button className="add-button" onClick={() => { setCartOpen(false); setNotice("Checkout is planned for a future demo milestone."); window.setTimeout(() => setNotice(""), 2600); }}>CONTINUE TO DEMO CHECKOUT <ArrowIcon /></button><button className="clear-cart" onClick={() => setCart([])}>CLEAR BAG</button></div>
              </>
            ) : <div className="cart-empty"><div className="empty-bag"><BagIcon /></div><h3>YOUR BAG IS EMPTY.</h3><p>Explore the expanded edit and find your next form.</p><button className="add-button" onClick={() => setCartOpen(false)}>EXPLORE COLLECTION <ArrowIcon /></button></div>}
          </aside>
        </div>
      )}
      {notice && <div className="toast" role="status">{notice}</div>}
    </main>
  );
}
