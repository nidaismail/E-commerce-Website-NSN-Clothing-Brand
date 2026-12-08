import type {
  Category,
  PaginatedProducts,
  ProductDetail,
  ProductSummary,
  Review,
} from "@/lib/types";

export const DEMO_CATEGORIES: Category[] = [
  {
    id: "cat-womens-wear",
    name: "Women's Wear",
    slug: "womens-wear",
    description:
      "Contemporary silhouettes, breathable linens, and effortless everyday elegance tailored for modern wardrobes.",
    image_url: "/images/womens-wear.png",
    parent_id: null,
    sort_order: 1,
    is_active: true,
    product_count: 3,
  },
  {
    id: "cat-handmade-purses",
    name: "Handmade Purses",
    slug: "handmade-purses",
    description:
      "One-of-a-kind artisan purses crafted by hand with woven macrame, pearls, and textured leather trims.",
    image_url: "/images/handmade-purse.png",
    parent_id: null,
    sort_order: 2,
    is_active: true,
    product_count: 3,
  },
  {
    id: "cat-sweaters",
    name: "Sweaters & Knitwear",
    slug: "sweaters",
    description:
      "Hand-finished cable knits, soft merino blends, and cozy statement sweaters for crisp evenings.",
    image_url: "/images/knit-sweater.png",
    parent_id: null,
    sort_order: 3,
    is_active: true,
    product_count: 3,
  },
];

export const DEMO_PRODUCTS: ProductDetail[] = [
  {
    id: "prod-noor",
    category_id: "cat-womens-wear",
    category_name: "Women's Wear",
    category_slug: "womens-wear",
    name: "Noor Tailored Linen Midi Dress",
    slug: "noor-tailored-linen-co-ord-set",
    description:
      "A softly structured pleated linen midi dress crafted from breathable European flax linen. Designed for effortless day-to-evening elegance with crisp tailoring and graceful movement.",
    base_price: 6850,
    compare_at_price: 7900,
    material: "100% Pure European Flax Linen",
    care_instructions: "Gentle cold wash or hand wash. Line dry in shade and steam lightly.",
    is_handmade: false,
    is_featured: true,
    is_active: true,
    primary_image: "/images/womens-wear.png",
    hover_image: "/images/rack-dress-terracotta.png",
    available_colors: [
      { name: "Terracotta Rose", hex: "#B86B58" },
      { name: "Warm Sand", hex: "#D7C7B2" },
    ],
    available_sizes: ["S", "M", "L"],
    total_stock: 38,
    avg_rating: 4.9,
    review_count: 2,
    created_at: "2026-12-01T10:00:00Z",
    images: [
      { id: "img-noor-1", product_id: "prod-noor", variant_id: null, url: "/images/womens-wear.png", alt_text: "Noor Linen Dress", is_primary: true, sort_order: 0 },
      { id: "img-noor-2", product_id: "prod-noor", variant_id: null, url: "/images/rack-dress-terracotta.png", alt_text: "Noor Terracotta Flatlay", is_primary: false, sort_order: 1 },
    ],
    variants: [
      { id: "var-noor-s-ter", product_id: "prod-noor", sku: "NSN-WW-NOOR-S-TER", size: "S", color_name: "Terracotta Rose", color_hex: "#B86B58", price_override: null, stock_qty: 12, is_active: true },
      { id: "var-noor-m-ter", product_id: "prod-noor", sku: "NSN-WW-NOOR-M-TER", size: "M", color_name: "Terracotta Rose", color_hex: "#B86B58", price_override: null, stock_qty: 16, is_active: true },
      { id: "var-noor-l-ter", product_id: "prod-noor", sku: "NSN-WW-NOOR-L-TER", size: "L", color_name: "Terracotta Rose", color_hex: "#B86B58", price_override: null, stock_qty: 10, is_active: true },
    ],
  },
  {
    id: "prod-zoya",
    category_id: "cat-womens-wear",
    category_name: "Women's Wear",
    category_slug: "womens-wear",
    name: "Zoya Belted Silk-Linen Dress",
    slug: "zoya-pleated-midi-dress",
    description:
      "Fluid belted button-down midi silhouette with cuffed sleeves and a flattering waist tie. Tailored in a breathable cotton-silk blend for refined modern comfort.",
    base_price: 5950,
    compare_at_price: null,
    material: "70% Combed Cotton, 30% Mulberry Silk",
    care_instructions: "Dry clean recommended or gentle cold hand wash.",
    is_handmade: false,
    is_featured: true,
    is_active: true,
    primary_image: "/images/rack-dress-sage.png",
    hover_image: "/images/womens-wear.png",
    available_colors: [
      { name: "Emerald Sage", hex: "#4E7C64" },
      { name: "Midnight Navy", hex: "#2D3B55" },
    ],
    available_sizes: ["XS", "S", "M", "L"],
    total_stock: 32,
    avg_rating: 4.8,
    review_count: 1,
    created_at: "2026-12-02T10:00:00Z",
    images: [
      { id: "img-zoya-1", product_id: "prod-zoya", variant_id: null, url: "/images/rack-dress-sage.png", alt_text: "Zoya Emerald Dress", is_primary: true, sort_order: 0 },
      { id: "img-zoya-2", product_id: "prod-zoya", variant_id: null, url: "/images/womens-wear.png", alt_text: "Zoya Lookbook", is_primary: false, sort_order: 1 },
    ],
    variants: [
      { id: "var-zoya-xs-sag", product_id: "prod-zoya", sku: "NSN-WW-ZOYA-XS-SAG", size: "XS", color_name: "Emerald Sage", color_hex: "#4E7C64", price_override: null, stock_qty: 6, is_active: true },
      { id: "var-zoya-s-sag", product_id: "prod-zoya", sku: "NSN-WW-ZOYA-S-SAG", size: "S", color_name: "Emerald Sage", color_hex: "#4E7C64", price_override: null, stock_qty: 14, is_active: true },
      { id: "var-zoya-m-nvy", product_id: "prod-zoya", sku: "NSN-WW-ZOYA-M-NVY", size: "M", color_name: "Midnight Navy", color_hex: "#2D3B55", price_override: null, stock_qty: 12, is_active: true },
    ],
  },
  {
    id: "prod-ayla",
    category_id: "cat-womens-wear",
    category_name: "Women's Wear",
    category_slug: "womens-wear",
    name: "Ayla Midnight Belted Kurta Dress",
    slug: "ayla-embroidered-cotton-kurta",
    description:
      "Minimalist architectural belted dress in deep midnight navy with clean concealed stitching and breathable cambric cotton drape.",
    base_price: 4450,
    compare_at_price: 5200,
    material: "100% Combed Cambric Cotton",
    care_instructions: "Cold wash inside out with mild detergent.",
    is_handmade: true,
    is_featured: false,
    is_active: true,
    primary_image: "/images/rack-dress-navy.png",
    hover_image: "/images/womens-wear.png",
    available_colors: [{ name: "Midnight Navy", hex: "#2D3B55" }],
    available_sizes: ["S", "M", "L"],
    total_stock: 24,
    avg_rating: 4.7,
    review_count: 1,
    created_at: "2026-11-28T10:00:00Z",
    images: [
      { id: "img-ayla-1", product_id: "prod-ayla", variant_id: null, url: "/images/rack-dress-navy.png", alt_text: "Ayla Midnight Dress", is_primary: true, sort_order: 0 },
    ],
    variants: [
      { id: "var-ayla-s-nvy", product_id: "prod-ayla", sku: "NSN-WW-AYLA-S-NVY", size: "S", color_name: "Midnight Navy", color_hex: "#2D3B55", price_override: null, stock_qty: 9, is_active: true },
      { id: "var-ayla-m-nvy", product_id: "prod-ayla", sku: "NSN-WW-AYLA-M-NVY", size: "M", color_name: "Midnight Navy", color_hex: "#2D3B55", price_override: null, stock_qty: 15, is_active: true },
    ],
  },
  {
    id: "prod-meher",
    category_id: "cat-handmade-purses",
    category_name: "Handmade Purses",
    category_slug: "handmade-purses",
    name: "Meher Handwoven Macrame Purse",
    slug: "meher-handwoven-macrame-pearl-purse",
    description:
      "Painstakingly knotted by hand over 14 hours using organic braided cotton cord, framed with warm caramel leather trim, brass hardware, and a lined interior.",
    base_price: 4250,
    compare_at_price: 4950,
    material: "Organic Braided Cotton Cord & Caramel Leather Trim",
    care_instructions: "Spot clean gently with a damp cloth. Store in included dust bag.",
    is_handmade: true,
    is_featured: true,
    is_active: true,
    primary_image: "/images/handmade-purse.png",
    hover_image: "/images/rack-purse-woven.png",
    available_colors: [
      { name: "Ivory & Caramel", hex: "#A9744F" },
      { name: "Natural Ivory", hex: "#EFE9DC" },
    ],
    available_sizes: ["One Size"],
    total_stock: 17,
    avg_rating: 5.0,
    review_count: 2,
    created_at: "2026-12-03T10:00:00Z",
    images: [
      { id: "img-meher-1", product_id: "prod-meher", variant_id: null, url: "/images/handmade-purse.png", alt_text: "Meher Handmade Purse", is_primary: true, sort_order: 0 },
      { id: "img-meher-2", product_id: "prod-meher", variant_id: null, url: "/images/rack-purse-woven.png", alt_text: "Meher Woven Detail", is_primary: false, sort_order: 1 },
    ],
    variants: [
      { id: "var-meher-os-crm", product_id: "prod-meher", sku: "NSN-HP-MEHR-OS-CRM", size: "One Size", color_name: "Ivory & Caramel", color_hex: "#A9744F", price_override: null, stock_qty: 10, is_active: true },
      { id: "var-meher-os-ivr", product_id: "prod-meher", sku: "NSN-HP-MEHR-OS-IVR", size: "One Size", color_name: "Natural Ivory", color_hex: "#EFE9DC", price_override: null, stock_qty: 7, is_active: true },
    ],
  },
  {
    id: "prod-sana",
    category_id: "cat-handmade-purses",
    category_name: "Handmade Purses",
    category_slug: "handmade-purses",
    name: "Sana Crochet Crossbody Tote",
    slug: "sana-crochet-crossbody-tote",
    description:
      "Structured hand-crocheted daily crossbody bag with reinforced saddle-brown straps, brushed brass clasps, and a spacious pocket for daily essentials.",
    base_price: 3800,
    compare_at_price: null,
    material: "Mercerized Cotton Yarn & Textured Vegan Leather",
    care_instructions: "Spot clean only. Keep in dust bag when stored.",
    is_handmade: true,
    is_featured: true,
    is_active: true,
    primary_image: "/images/rack-purse-woven.png",
    hover_image: "/images/handmade-purse.png",
    available_colors: [
      { name: "Oatmeal & Saddle", hex: "#B5634A" },
      { name: "Natural Cream", hex: "#D8CBB8" },
    ],
    available_sizes: ["One Size"],
    total_stock: 20,
    avg_rating: 4.8,
    review_count: 1,
    created_at: "2026-12-01T08:00:00Z",
    images: [
      { id: "img-sana-1", product_id: "prod-sana", variant_id: null, url: "/images/rack-purse-woven.png", alt_text: "Sana Crochet Tote", is_primary: true, sort_order: 0 },
    ],
    variants: [
      { id: "var-sana-os-oat", product_id: "prod-sana", sku: "NSN-HP-SANA-OS-OAT", size: "One Size", color_name: "Oatmeal & Saddle", color_hex: "#B5634A", price_override: null, stock_qty: 12, is_active: true },
      { id: "var-sana-os-crm", product_id: "prod-sana", sku: "NSN-HP-SANA-OS-CRM", size: "One Size", color_name: "Natural Cream", color_hex: "#D8CBB8", price_override: null, stock_qty: 8, is_active: true },
    ],
  },
  {
    id: "prod-laila",
    category_id: "cat-handmade-purses",
    category_name: "Handmade Purses",
    category_slug: "handmade-purses",
    name: "Laila Artisan Bucket Bag",
    slug: "laila-beaded-evening-clutch",
    description:
      "Sculpted hand-woven bucket purse with braided caramel handles and drawstring closure—lightweight, timeless, and crafted in small studio batches.",
    base_price: 4900,
    compare_at_price: 5600,
    material: "Woven Cotton Canvas & Vegetable-Tanned Trim",
    care_instructions: "Wipe with a soft dry cloth.",
    is_handmade: true,
    is_featured: false,
    is_active: true,
    primary_image: "/images/handmade-purse.png",
    hover_image: "/images/rack-purse-woven.png",
    available_colors: [{ name: "Champagne & Tan", hex: "#D4B483" }],
    available_sizes: ["One Size"],
    total_stock: 10,
    avg_rating: 4.9,
    review_count: 1,
    created_at: "2026-11-27T10:00:00Z",
    images: [
      { id: "img-laila-1", product_id: "prod-laila", variant_id: null, url: "/images/handmade-purse.png", alt_text: "Laila Bucket Bag", is_primary: true, sort_order: 0 },
    ],
    variants: [
      { id: "var-laila-os-gld", product_id: "prod-laila", sku: "NSN-HP-LAIL-OS-GLD", size: "One Size", color_name: "Champagne & Tan", color_hex: "#D4B483", price_override: null, stock_qty: 10, is_active: true },
    ],
  },
  {
    id: "prod-hira",
    category_id: "cat-sweaters",
    category_name: "Sweaters & Knitwear",
    category_slug: "sweaters",
    name: "Hira Hand-Knitted Cable Sweater",
    slug: "hira-hand-knitted-cable-cardigan",
    description:
      "Chunky heritage cable-knit sweater finished by hand with tactile diamond & rope stitch patterns and a cozy relaxed drape in oatmeal merino wool.",
    base_price: 6400,
    compare_at_price: 7200,
    material: "75% Merino Wool, 25% Soft Organic Cotton",
    care_instructions: "Hand wash cold with wool detergent. Lay flat on a towel to dry.",
    is_handmade: true,
    is_featured: true,
    is_active: true,
    primary_image: "/images/knit-sweater.png",
    hover_image: "/images/rack-sweater-oatmeal.png",
    available_colors: [
      { name: "Oatmeal Cream", hex: "#E7DEC8" },
      { name: "Rosewood", hex: "#9E5A5E" },
    ],
    available_sizes: ["S", "M", "L"],
    total_stock: 33,
    avg_rating: 5.0,
    review_count: 2,
    created_at: "2026-12-04T10:00:00Z",
    images: [
      { id: "img-hira-1", product_id: "prod-hira", variant_id: null, url: "/images/knit-sweater.png", alt_text: "Hira Cable Knit", is_primary: true, sort_order: 0 },
      { id: "img-hira-2", product_id: "prod-hira", variant_id: null, url: "/images/rack-sweater-oatmeal.png", alt_text: "Hira Studio Cutout", is_primary: false, sort_order: 1 },
    ],
    variants: [
      { id: "var-hira-s-oat", product_id: "prod-hira", sku: "NSN-SW-HIRA-S-OAT", size: "S", color_name: "Oatmeal Cream", color_hex: "#E7DEC8", price_override: null, stock_qty: 11, is_active: true },
      { id: "var-hira-m-oat", product_id: "prod-hira", sku: "NSN-SW-HIRA-M-OAT", size: "M", color_name: "Oatmeal Cream", color_hex: "#E7DEC8", price_override: null, stock_qty: 14, is_active: true },
      { id: "var-hira-l-rsw", product_id: "prod-hira", sku: "NSN-SW-HIRA-L-RSW", size: "L", color_name: "Rosewood", color_hex: "#9E5A5E", price_override: null, stock_qty: 8, is_active: true },
    ],
  },
  {
    id: "prod-mina",
    category_id: "cat-sweaters",
    category_name: "Sweaters & Knitwear",
    category_slug: "sweaters",
    name: "Mina Charcoal Knit Pullover",
    slug: "mina-ribbed-turtleneck-pullover",
    description:
      "Rich charcoal cable-textured knit pullover with ribbed cuffs and hem. Effortlessly warm for crisp evenings and minimalist winter layering.",
    base_price: 5200,
    compare_at_price: null,
    material: "60% Viscose, 25% Merino Wool, 15% Nylon",
    care_instructions: "Cold delicate wash in mesh bag. Dry flat.",
    is_handmade: false,
    is_featured: true,
    is_active: true,
    primary_image: "/images/rack-sweater-charcoal.png",
    hover_image: "/images/knit-sweater.png",
    available_colors: [{ name: "Charcoal", hex: "#333336" }],
    available_sizes: ["S", "M", "L"],
    total_stock: 28,
    avg_rating: 4.8,
    review_count: 1,
    created_at: "2026-12-02T12:00:00Z",
    images: [
      { id: "img-mina-1", product_id: "prod-mina", variant_id: null, url: "/images/rack-sweater-charcoal.png", alt_text: "Mina Charcoal Sweater", is_primary: true, sort_order: 0 },
    ],
    variants: [
      { id: "var-mina-s-chr", product_id: "prod-mina", sku: "NSN-SW-MINA-S-CHR", size: "S", color_name: "Charcoal", color_hex: "#333336", price_override: null, stock_qty: 10, is_active: true },
      { id: "var-mina-m-chr", product_id: "prod-mina", sku: "NSN-SW-MINA-M-CHR", size: "M", color_name: "Charcoal", color_hex: "#333336", price_override: null, stock_qty: 18, is_active: true },
    ],
  },
  {
    id: "prod-tara",
    category_id: "cat-sweaters",
    category_name: "Sweaters & Knitwear",
    category_slug: "sweaters",
    name: "Tara Rosewood Cable Sweater",
    slug: "tara-artisan-cropped-knit-vest",
    description:
      "Hand-loomed rosewood textured knit sweater crafted for soft warmth and an elevated modern editorial silhouette.",
    base_price: 3950,
    compare_at_price: 4500,
    material: "80% Combed Cotton, 20% Soft Wool",
    care_instructions: "Hand wash cold. Reshape and dry flat.",
    is_handmade: true,
    is_featured: false,
    is_active: true,
    primary_image: "/images/rack-sweater-rosewood.png",
    hover_image: "/images/knit-sweater.png",
    available_colors: [{ name: "Dusty Rosewood", hex: "#A86C70" }],
    available_sizes: ["S", "M", "L"],
    total_stock: 19,
    avg_rating: 4.9,
    review_count: 1,
    created_at: "2026-11-30T10:00:00Z",
    images: [
      { id: "img-tara-1", product_id: "prod-tara", variant_id: null, url: "/images/rack-sweater-rosewood.png", alt_text: "Tara Rosewood Sweater", is_primary: true, sort_order: 0 },
    ],
    variants: [
      { id: "var-tara-s-rsw", product_id: "prod-tara", sku: "NSN-SW-TARA-S-RSW", size: "S", color_name: "Dusty Rosewood", color_hex: "#A86C70", price_override: null, stock_qty: 7, is_active: true },
      { id: "var-tara-m-rsw", product_id: "prod-tara", sku: "NSN-SW-TARA-M-RSW", size: "M", color_name: "Dusty Rosewood", color_hex: "#A86C70", price_override: null, stock_qty: 12, is_active: true },
    ],
  },
];

export const DEMO_REVIEWS: Record<string, Review[]> = {
  "hira-hand-knitted-cable-cardigan": [
    {
      id: "rev-1",
      user_id: "u-demo-1",
      user_name: "Ayesha K.",
      product_id: "prod-hira",
      rating: 5,
      title: "Incredibly soft merino knit",
      comment: "The cable knit texture looks even richer in person. Warm without feeling heavy!",
      is_verified_purchase: true,
      created_at: "2026-12-03T14:20:00Z",
    },
  ],
  "meher-handwoven-macrame-pearl-purse": [
    {
      id: "rev-2",
      user_id: "u-demo-2",
      user_name: "Mahnoor S.",
      product_id: "prod-meher",
      rating: 5,
      title: "True artisan craftsmanship",
      comment: "Every knot is neat and sturdy, and the caramel strap pairs effortlessly with neutral outfits.",
      is_verified_purchase: true,
      created_at: "2026-12-02T11:15:00Z",
    },
  ],
};

export function queryDemoProducts(opts: {
  category?: string;
  q?: string;
  size?: string;
  handmade?: boolean;
  featured?: boolean;
  sort?: string;
  page?: number;
  page_size?: number;
}): PaginatedProducts {
  let list: ProductSummary[] = [...DEMO_PRODUCTS];

  if (opts.category) {
    list = list.filter((p) => p.category_slug === opts.category);
  }
  if (opts.q) {
    const needle = opts.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.category_name.toLowerCase().includes(needle)
    );
  }
  if (opts.size) {
    const s = opts.size.toLowerCase();
    list = list.filter((p) => p.available_sizes.some((sz) => sz.toLowerCase() === s));
  }
  if (opts.handmade) {
    list = list.filter((p) => p.is_handmade);
  }
  if (opts.featured) {
    list = list.filter((p) => p.is_featured);
  }

  if (opts.sort === "price_asc") {
    list.sort((a, b) => Number(a.base_price) - Number(b.base_price));
  } else if (opts.sort === "price_desc") {
    list.sort((a, b) => Number(b.base_price) - Number(a.base_price));
  } else if (opts.sort === "featured") {
    list.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
  } else {
    list.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  const page = opts.page || 1;
  const pageSize = opts.page_size || 12;
  const total = list.length;
  const pages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;

  return {
    items: list.slice(start, start + pageSize),
    total,
    page,
    page_size: pageSize,
    pages,
  };
}

export function getDemoProductBySlug(slug: string): ProductDetail | null {
  return DEMO_PRODUCTS.find((p) => p.slug === slug) || null;
}
