"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, Sparkles, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { DEMO_CATEGORIES, queryDemoProducts } from "@/lib/demoCatalog";
import type { Category, PaginatedProducts } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";

const SIZES = ["XS", "S", "M", "L", "One Size"];

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [data, setData] = useState<PaginatedProducts | null>(null);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get("category") || "";
  const q = searchParams.get("q") || "";
  const size = searchParams.get("size") || "";
  const handmade = searchParams.get("handmade") === "true";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page") || "1");

  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  const updateFilter = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v) params.delete(k);
      else params.set(k, v);
    });
    if (!("page" in updates)) {
      params.delete("page");
    }
    const qs = params.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  };

  useEffect(() => {
    apiFetch<Category[]>("/categories", { auth: false, includeCartSession: false })
      .then((cats) => setCategories(cats.length > 0 ? cats : DEMO_CATEGORIES))
      .catch(() => setCategories(DEMO_CATEGORIES));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (q) params.set("q", q);
    if (size) params.set("size", size);
    if (handmade) params.set("handmade", "true");
    if (sort) params.set("sort", sort);
    params.set("page", String(page));
    params.set("page_size", "12");

    apiFetch<PaginatedProducts>(`/products?${params.toString()}`, {
      auth: false,
      includeCartSession: false,
    })
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) {
          setData(
            queryDemoProducts({
              category: category || undefined,
              q: q || undefined,
              size: size || undefined,
              handmade: handmade || undefined,
              sort,
              page,
              page_size: 12,
            })
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, q, size, handmade, sort, page]);

  const activeCategoryName =
    categories.find((c) => c.slug === category)?.name || "All Collections";

  const hasFilters = Boolean(category || q || size || handmade);

  return (
    <div className="nsn-container py-12">
      {/* Header */}
      <div className="border-b border-sandBorder pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
          NSN Studio Catalog
        </p>
        <div className="mt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium text-ink">
              {activeCategoryName}
            </h1>
            <p className="mt-2 text-sm text-taupe">
              {data ? `${data.total} piece${data.total === 1 ? "" : "s"} available` : "Loading pieces..."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateFilter({ q: searchInput.trim() || null });
              }}
              className="flex items-center rounded-full border border-sandBorder bg-white px-4 py-2"
            >
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search pieces..."
                className="w-40 sm:w-52 bg-transparent text-xs text-ink placeholder:text-taupe focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    updateFilter({ q: null });
                  }}
                  className="text-taupe hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            <select
              value={sort}
              onChange={(e) => updateFilter({ sort: e.target.value })}
              className="rounded-full border border-sandBorder bg-white px-4 py-2 text-xs font-medium text-ink focus:border-ink focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="py-6 flex flex-wrap items-center justify-between gap-4 border-b border-sandBorder/70">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-taupe mr-2">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Category:
          </span>
          <button
            type="button"
            onClick={() => updateFilter({ category: null })}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              !category
                ? "bg-ink text-ivory"
                : "border border-sandBorder bg-white text-ink hover:border-ink"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateFilter({ category: cat.slug })}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                category === cat.slug
                  ? "bg-ink text-ivory"
                  : "border border-sandBorder bg-white text-ink hover:border-ink"
              }`}
            >
              {cat.name}
            </button>
          ))}

          <button
            type="button"
            onClick={() => updateFilter({ handmade: handmade ? null : "true" })}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition ${
              handmade
                ? "bg-clay text-white"
                : "border border-sandBorder bg-white text-ink hover:border-clay"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Handmade Only
          </button>
        </div>

        {/* Sizes */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs uppercase tracking-wider text-taupe mr-1">Size:</span>
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => updateFilter({ size: size === s ? null : s })}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                size === s
                  ? "bg-ink text-ivory"
                  : "border border-sandBorder bg-white text-ink hover:border-ink"
              }`}
            >
              {s}
            </button>
          ))}
          {hasFilters && (
            <button
              type="button"
              onClick={() => router.push("/shop")}
              className="ml-2 text-xs font-medium text-clay underline underline-offset-4"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      <div className="pt-10">
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3 animate-pulse">
                <div className="aspect-[3/4] rounded-2xl bg-stoneSoft" />
                <div className="h-4 w-2/3 rounded bg-stoneSoft" />
                <div className="h-4 w-1/3 rounded bg-stoneSoft" />
              </div>
            ))}
          </div>
        ) : data && data.items.length > 0 ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
              {data.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {data.pages > 1 && (
              <div className="mt-14 flex items-center justify-center gap-2">
                {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateFilter({ page: String(p) })}
                    className={`h-10 w-10 rounded-full text-xs font-semibold transition ${
                      p === data.page
                        ? "bg-ink text-ivory"
                        : "border border-sandBorder bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-sandBorder bg-white py-16 px-6 text-center">
            <p className="font-serif text-2xl text-ink">No matching pieces found</p>
            <p className="mt-2 text-sm text-taupe">
              Try adjusting your filters or explore our full collection.
            </p>
            <button
              type="button"
              onClick={() => router.push("/shop")}
              className="mt-6 rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-clay transition"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="nsn-container py-16 text-center text-sm text-taupe">
          Loading NSN collection...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
