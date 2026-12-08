"use client";

import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPKR, resolveMediaUrl } from "@/lib/api";
import type { ProductSummary } from "@/lib/types";

export function ProductCard({ product }: { product: ProductSummary }) {
  const { wishlistIds, toggleWishlist } = useStore();
  const isSaved = wishlistIds.has(product.id);
  const hasSale =
    product.compare_at_price &&
    Number(product.compare_at_price) > Number(product.base_price);

  return (
    <div className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-stoneSoft">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={resolveMediaUrl(product.primary_image)}
            alt={product.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.is_handmade && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ivory/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink shadow-sm backdrop-blur">
              <Sparkles className="h-3 w-3 text-clay" />
              Handmade
            </span>
          )}
          {hasSale && (
            <span className="inline-flex w-fit rounded-full bg-clay px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
              Sale
            </span>
          )}
          {product.total_stock === 0 && (
            <span className="inline-flex w-fit rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ivory">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 text-ink shadow-sm backdrop-blur hover:bg-white transition"
          aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
        >
          <Heart
            className={`h-4 w-4 transition ${
              isSaved ? "fill-clay text-clay" : "text-ink"
            }`}
          />
        </button>

        {/* Quick View Bar */}
        <Link
          href={`/products/${product.slug}`}
          className="absolute inset-x-3 bottom-3 translate-y-2 rounded-full bg-ivory/95 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-ink opacity-0 shadow-md backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-ink hover:text-ivory"
        >
          Select Options
        </Link>
      </div>

      {/* Info */}
      <div className="mt-3.5 flex flex-col gap-1">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-taupe">
          <span>{product.category_name}</span>
          {product.available_colors.length > 0 && (
            <div className="flex items-center gap-1">
              {product.available_colors.slice(0, 4).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="h-3 w-3 rounded-full border border-ink/15"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="font-serif text-lg font-medium text-ink group-hover:text-clay transition line-clamp-1"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-ink">{formatPKR(product.base_price)}</span>
          {hasSale && (
            <span className="text-xs text-taupe line-through">
              {formatPKR(product.compare_at_price)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
