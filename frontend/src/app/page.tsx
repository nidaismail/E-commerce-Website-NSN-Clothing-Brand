"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import { apiFetch, resolveMediaUrl } from "@/lib/api";
import { DEMO_CATEGORIES, DEMO_PRODUCTS, queryDemoProducts } from "@/lib/demoCatalog";
import type { Category, PaginatedProducts, ProductSummary } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";
import { BoutiqueRackHero } from "@/components/BoutiqueRackHero";

const FALLBACK_CATEGORIES = [
  {
    name: "Women's Wear",
    slug: "womens-wear",
    tagline: "Tailored linens & fluid silhouettes",
    image_url: "/images/womens-wear.png",
  },
  {
    name: "Handmade Purses",
    slug: "handmade-purses",
    tagline: "Artisan woven & beaded pieces",
    image_url: "/images/handmade-purse.png",
  },
  {
    name: "Sweaters & Knitwear",
    slug: "sweaters",
    tagline: "Hand-finished cable & merino knits",
    image_url: "/images/knit-sweater.png",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<ProductSummary[]>([]);
  const [rackProducts, setRackProducts] = useState<ProductSummary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [cats, prods, allProds] = await Promise.all([
          apiFetch<Category[]>("/categories", { auth: false, includeCartSession: false }),
          apiFetch<PaginatedProducts>("/products?featured=true&page_size=8", {
            auth: false,
            includeCartSession: false,
          }),
          apiFetch<PaginatedProducts>("/products?page_size=12", {
            auth: false,
            includeCartSession: false,
          }),
        ]);
        if (!active) return;
        setCategories(cats.length > 0 ? cats : DEMO_CATEGORIES);
        setFeatured(
          prods.items.length > 0 ? prods.items : queryDemoProducts({ featured: true, page_size: 8 }).items
        );
        setRackProducts(allProds.items.length > 0 ? allProds.items : DEMO_PRODUCTS);
      } catch {
        if (!active) return;
        setCategories(DEMO_CATEGORIES);
        setFeatured(queryDemoProducts({ featured: true, page_size: 8 }).items);
        setRackProducts(DEMO_PRODUCTS);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const displayCategories =
    categories.length > 0
      ? categories.slice(0, 3).map((c) => ({
          name: c.name,
          slug: c.slug,
          tagline: c.description || "Explore the collection",
          image_url: c.image_url || "/images/womens-wear.png",
        }))
      : FALLBACK_CATEGORIES;

  return (
    <div>
      {/* Interactive 3D Boutique Clothing Rack Hero */}
      <BoutiqueRackHero products={rackProducts} />

      {/* Value Pillars */}
      <section className="border-b border-sandBorder bg-white">
        <div className="nsn-container py-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <Sparkles className="h-5 w-5 text-clay flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">Artisan Crafted</p>
              <p className="text-xs text-taupe">Small-batch handmade purses &amp; cable knits</p>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <Truck className="h-5 w-5 text-clay flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">Nationwide COD</p>
              <p className="text-xs text-taupe">Free shipping above PKR 5,000</p>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <RefreshCw className="h-5 w-5 text-clay flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">7-Day Easy Exchange</p>
              <p className="text-xs text-taupe">Hassle-free size exchanges on all orders</p>
            </div>
          </div>
        </div>
      </section>

      {/* Category Spotlights */}
      <section className="nsn-container pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
              Curated Categories
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-ink">
              Shop by Signature Line
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink hover:text-clay transition"
          >
            View All Pieces <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayCategories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-stoneSoft"
            >
              <img
                src={resolveMediaUrl(cat.image_url)}
                alt={cat.name}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
              <div className="absolute inset-x-6 bottom-6 text-ivory">
                <h3 className="font-serif text-3xl font-medium">{cat.name}</h3>
                <p className="mt-1.5 text-xs text-ivory/80 line-clamp-2">{cat.tagline}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8C5B0] group-hover:translate-x-1 transition">
                  Explore <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Collection */}
      <section className="nsn-container pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
              NSN Studio Edit
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-ink">
              Featured Arrivals
            </h2>
          </div>
          <Link
            href="/shop?sort=featured"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink hover:text-clay transition"
          >
            Browse Full Catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3 animate-pulse">
                <div className="aspect-[3/4] rounded-2xl bg-stoneSoft" />
                <div className="h-4 w-2/3 rounded bg-stoneSoft" />
                <div className="h-4 w-1/3 rounded bg-stoneSoft" />
              </div>
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-sandBorder bg-white p-10 text-center">
            <p className="font-serif text-2xl text-ink">NSN Catalog Ready to Connect</p>
            <p className="mt-2 text-sm text-taupe">
              Start the FastAPI backend and PostgreSQL database to load live NSN pieces.
            </p>
          </div>
        )}
      </section>

      {/* Editorial Craft Story Banner */}
      <section className="nsn-container pt-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-3xl border border-sandBorder bg-stoneSoft/80">
          <div className="p-10 sm:p-14 flex flex-col justify-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
              The NSN Philosophy
            </span>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-medium leading-tight text-ink">
              Slow Fashion Made for Modern Living.
            </h2>
            <p className="mt-5 text-sm sm:text-base leading-relaxed text-taupe">
              Every NSN handmade purse is knotted and embellished over hours by skilled
              women artisans, while our sweaters and tailored linens are chosen for
              breathable natural fibers that stay in your wardrobe season after season.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/shop?category=handmade-purses"
                className="rounded-full bg-ink px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-clay transition"
              >
                Shop Handmade Purses
              </Link>
              <Link
                href="/track-order"
                className="inline-flex items-center gap-2 rounded-full border border-ink/30 px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink hover:border-ink transition"
              >
                <ShieldCheck className="h-4 w-4" />
                Track Existing Order
              </Link>
            </div>
          </div>
          <div className="relative min-h-[340px]">
            <img
              src="/images/womens-wear.png"
              alt="NSN Artisan Craftsmanship"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
