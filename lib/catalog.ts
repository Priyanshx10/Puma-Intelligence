import { productMedia } from "@/lib/product-media";

export type CatalogCategory = "Sportstyle" | "Running" | "Training";

export type CatalogProduct = {
  id: string;
  name: string;
  family: string;
  category: CatalogCategory;
  price: number;
  color: string;
  description: string;
  sizes: string[];
  material: string;
  tags: string[];
  image: string;
  imageSource: string;
  photographer: string;
};

/**
 * Searchable server-side projection of the fictional storefront catalogue.
 * Keep prices and product claims aligned with the UI catalogue in app/page.tsx.
 * All entries are synthetic portfolio-demo data, not live PUMA inventory.
 */
const catalogProductData: Omit<CatalogProduct, "image" | "imageSource" | "photographer">[] = [
  { id: "si-speedform-01", name: "Speedform Racer", family: "ARCHIVE / MOTORSPORT", category: "Sportstyle", price: 6499, color: "Black / Signal Red", description: "Low-profile motorsport-inspired everyday sneaker concept.", sizes: ["7", "8", "9", "10", "11"], material: "Sculpted synthetic upper", tags: ["sneakers", "casual", "motorsport", "black"] },
  { id: "si-court-02", name: "Court Classic 82", family: "TERRACE / HERITAGE", category: "Sportstyle", price: 5299, color: "Warm White / Navy", description: "Clean court-inspired everyday sneaker concept.", sizes: ["6", "7", "8", "9", "10", "11"], material: "Soft-touch court upper", tags: ["sneakers", "casual", "court", "white", "heritage"] },
  { id: "si-nitro-03", name: "Velocity Form 4", family: "RUNNING / DAILY TRAINER", category: "Running", price: 8999, color: "Charcoal / Signal Blue", description: "Cushioned daily trainer concept with engineered mesh and sculpted midsole.", sizes: ["7", "8", "9", "10", "11", "12"], material: "Engineered mesh / foam", tags: ["running", "daily trainer", "cushioning", "blue"] },
  { id: "si-track-04", name: "Track Lab Jacket", family: "TRAINING / LAYERING", category: "Training", price: 4599, color: "Black / Graphite", description: "Technical warm-up layer concept with articulated panels and zip pockets.", sizes: ["S", "M", "L", "XL", "XXL"], material: "Lightweight woven shell", tags: ["jacket", "training", "black", "warm-up"] },
  { id: "si-velocity-05", name: "Velocity Sculpt X", family: "RUNNING / ENERGY RETURN", category: "Running", price: 10999, color: "Carbon / Signal Red", description: "Road-running concept with a sculpted rocker profile and engineered mesh.", sizes: ["7", "8", "9", "10", "11", "12"], material: "Engineered mesh / sculpted foam", tags: ["running", "road", "cushioning", "red"] },
  { id: "si-terra-06", name: "Terra Trail 2", family: "RUNNING / OFF-ROAD", category: "Running", price: 9499, color: "Moss / Sandstone", description: "Trail-ready concept with protective upper and rugged multi-surface outsole.", sizes: ["7", "8", "9", "10", "11"], material: "Ripstop-inspired textile", tags: ["running", "trail", "outdoor", "green"] },
  { id: "si-courtline-07", name: "Courtline 88", family: "SPORTSTYLE / COURT", category: "Sportstyle", price: 5799, color: "Ivory / Deep Navy", description: "Refined court silhouette concept with warm neutral panels.", sizes: ["6", "7", "8", "9", "10", "11"], material: "Synthetic leather concept", tags: ["sneakers", "court", "casual", "ivory"] },
  { id: "si-metro-08", name: "Metro Suede LX", family: "SPORTSTYLE / CITY", category: "Sportstyle", price: 6999, color: "Warm Taupe / Forest", description: "City-ready low profile with suede-inspired finish and heritage colour story.", sizes: ["6", "7", "8", "9", "10", "11"], material: "Suede-inspired upper", tags: ["sneakers", "suede", "casual", "city"] },
  { id: "si-aero-09", name: "Aero Knit Pro", family: "RUNNING / LIGHTWEIGHT", category: "Running", price: 8299, color: "Graphite / Volt", description: "Lightweight trainer concept with precision-knit upper and responsive cushioning.", sizes: ["7", "8", "9", "10", "11", "12"], material: "Technical knit / foam", tags: ["running", "lightweight", "knit", "breathable"] },
  { id: "si-tee-10", name: "Studio Training Tee", family: "TRAINING / ESSENTIALS", category: "Training", price: 1899, color: "Black / Ember", description: "Everyday training layer concept with relaxed athletic cut.", sizes: ["S", "M", "L", "XL", "XXL"], material: "Soft performance jersey", tags: ["t-shirt", "tee", "training", "black"] },
  { id: "si-hoodie-11", name: "Motion Zip Hoodie", family: "TRAINING / WARM-UP", category: "Training", price: 3999, color: "Slate / Chalk", description: "Zip hoodie concept with dimensional panels and adjustable hood.", sizes: ["S", "M", "L", "XL", "XXL"], material: "Brushed knit concept", tags: ["hoodie", "training", "warm-up", "zip"] },
  { id: "si-pant-12", name: "Warm-Up Track Pant", family: "TRAINING / MOVEMENT", category: "Training", price: 3299, color: "Black / Graphite", description: "Streamlined track-pant concept with articulated seams and tapered shape.", sizes: ["S", "M", "L", "XL", "XXL"], material: "Lightweight stretch weave", tags: ["pants", "track pant", "training", "black"] },
];

export const catalogProducts: CatalogProduct[] = catalogProductData.map((product) => ({
  ...product,
  image: productMedia[product.id].src,
  imageSource: productMedia[product.id].source,
  photographer: productMedia[product.id].photographer,
}));

export function searchCatalog(filters: {
  query?: string;
  category?: string;
  maxPrice?: number;
  size?: string;
  sort?: string;
}) {
  const normalizedQuery = filters.query?.trim().toLowerCase();
  const normalizedSize = filters.size?.trim().toLowerCase();

  const matches = catalogProducts.filter((product) => {
    const searchable = [
      product.name, product.family, product.category, product.color,
      product.description, product.material, ...product.tags,
    ].join(" ").toLowerCase();

    return (!normalizedQuery || searchable.includes(normalizedQuery))
      && (!filters.category || filters.category === "All" || product.category.toLowerCase() === filters.category.toLowerCase())
      && (filters.maxPrice === undefined || product.price <= filters.maxPrice)
      && (!normalizedSize || product.sizes.some((size) => size.toLowerCase() === normalizedSize));
  });

  if (filters.sort === "price-asc") matches.sort((a, b) => a.price - b.price);
  if (filters.sort === "price-desc") matches.sort((a, b) => b.price - a.price);

  return matches;
}
