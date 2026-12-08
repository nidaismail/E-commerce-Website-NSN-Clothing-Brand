"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { apiFetch, formatPKR, resolveMediaUrl } from "@/lib/api";
import { DEMO_REVIEWS, getDemoProductBySlug } from "@/lib/demoCatalog";
import { useStore } from "@/context/StoreContext";
import type { ProductDetail, Review } from "@/lib/types";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { user, addToCart, wishlistIds, toggleWishlist, notify } = useStore();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      apiFetch<ProductDetail>(`/products/${slug}`, { auth: false, includeCartSession: false }),
      apiFetch<Review[]>(`/products/${slug}/reviews`, { auth: false, includeCartSession: false }),
    ])
      .then(([prod, revs]) => {
        if (!active) return;
        setProduct(prod);
        setReviews(revs);
        setSelectedImage(prod.images[0]?.url || prod.primary_image || "/images/womens-wear.png");
        const firstActive = prod.variants.find((v) => v.is_active && v.stock_qty > 0) || prod.variants[0];
        if (firstActive) {
          setSelectedColor(firstActive.color_name);
          setSelectedSize(firstActive.size);
        }
      })
      .catch(() => {
        if (!active) return;
        const fallback = getDemoProductBySlug(slug);
        setProduct(fallback);
        setReviews(DEMO_REVIEWS[slug] || []);
        if (fallback) {
          setSelectedImage(fallback.images[0]?.url || fallback.primary_image || "/images/womens-wear.png");
          const firstActive =
            fallback.variants.find((v) => v.is_active && v.stock_qty > 0) || fallback.variants[0];
          if (firstActive) {
            setSelectedColor(firstActive.color_name);
            setSelectedSize(firstActive.size);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const colors = useMemo(() => {
    if (!product) return [];
    const map = new Map<string, string>();
    product.variants
      .filter((v) => v.is_active)
      .forEach((v) => {
        if (!map.has(v.color_name)) map.set(v.color_name, v.color_hex);
      });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [product]);

  const sizesForColor = useMemo(() => {
    if (!product) return [];
    return product.variants.filter((v) => v.is_active && v.color_name === selectedColor);
  }, [product, selectedColor]);

  const selectedVariant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find(
        (v) => v.is_active && v.color_name === selectedColor && v.size === selectedSize
      ) || null
    );
  }, [product, selectedColor, selectedSize]);

  const handleSelectColor = (colorName: string) => {
    setSelectedColor(colorName);
    if (!product) return;
    const matching = product.variants.filter((v) => v.is_active && v.color_name === colorName);
    const keepSize = matching.find((v) => v.size === selectedSize);
    if (!keepSize && matching[0]) {
      setSelectedSize(matching[0].size);
    }
    setQty(1);
  };

  const handleAddToBag = async () => {
    if (!selectedVariant) return;
    setAdding(true);
    try {
      await addToCart(selectedVariant.id, qty);
    } catch {
      // Errors are surfaced cleanly via toast notifications
    } finally {
      setAdding(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    try {
      const created = await apiFetch<Review>(`/products/${product.slug}/reviews`, {
        method: "POST",
        body: JSON.stringify({
          rating,
          title: reviewTitle.trim() || null,
          comment: reviewComment.trim(),
        }),
      });
      setReviews((prev) => [created, ...prev]);
      setReviewTitle("");
      setReviewComment("");
      notify("Thank you for your review!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not submit review", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="nsn-container py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
        <div className="aspect-[3/4] rounded-3xl bg-stoneSoft" />
        <div className="space-y-4">
          <div className="h-6 w-1/3 bg-stoneSoft rounded" />
          <div className="h-12 w-3/4 bg-stoneSoft rounded" />
          <div className="h-8 w-1/4 bg-stoneSoft rounded" />
          <div className="h-28 w-full bg-stoneSoft rounded" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="nsn-container py-20 text-center">
        <h1 className="font-serif text-3xl text-ink">Piece Not Found</h1>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const displayPrice =
    selectedVariant?.price_override != null ? selectedVariant.price_override : product.base_price;
  const isSaved = wishlistIds.has(product.id);

  return (
    <div className="nsn-container py-10">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-xs text-taupe">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/shop?category=${product.category_slug}`} className="hover:text-ink">
          {product.category_name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-ink font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl bg-stoneSoft">
            <img
              src={resolveMediaUrl(selectedImage)}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            {product.is_handmade && (
              <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-clay" />
                Artisan Handmade
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImage(img.url)}
                  className={`h-24 w-20 flex-shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === img.url ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={resolveMediaUrl(img.url)}
                    alt={img.alt_text || product.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Picker */}
        <div className="lg:col-span-5 flex flex-col">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
            {product.category_name}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-ink leading-tight">
            {product.name}
          </h1>

          {/* Rating + Price */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-ink">
                {formatPKR(displayPrice)}
              </span>
              {product.compare_at_price &&
                Number(product.compare_at_price) > Number(displayPrice) && (
                  <span className="text-sm text-taupe line-through">
                    {formatPKR(product.compare_at_price)}
                  </span>
                )}
            </div>
            {product.review_count > 0 && (
              <div className="flex items-center gap-1 text-xs text-ink">
                <Star className="h-4 w-4 fill-clay text-clay" />
                <span className="font-semibold">{product.avg_rating}</span>
                <span className="text-taupe">({product.review_count})</span>
              </div>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-taupe">{product.description}</p>

          {/* Color Swatches */}
          <div className="mt-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Color: <span className="font-normal text-taupe">{selectedColor}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => handleSelectColor(c.name)}
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition ${
                    selectedColor === c.name
                      ? "border-ink bg-white font-semibold text-ink shadow-sm"
                      : "border-sandBorder bg-ivory text-taupe hover:border-ink/50"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-ink/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                Size: <span className="font-normal text-taupe">{selectedSize}</span>
              </p>
              {selectedVariant && (
                <span
                  className={`text-xs font-medium ${
                    selectedVariant.stock_qty === 0
                      ? "text-red-700"
                      : selectedVariant.stock_qty <= 5
                        ? "text-clay"
                        : "text-sage"
                  }`}
                >
                  {selectedVariant.stock_qty === 0
                    ? "Out of stock"
                    : selectedVariant.stock_qty <= 5
                      ? `Only ${selectedVariant.stock_qty} left`
                      : "In stock"}
                </span>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {sizesForColor.map((v) => {
                const out = v.stock_qty === 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={out}
                    onClick={() => {
                      setSelectedSize(v.size);
                      setQty(1);
                    }}
                    className={`min-w-[52px] rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                      selectedSize === v.size
                        ? "border-ink bg-ink text-ivory"
                        : out
                          ? "border-sandBorder bg-stoneSoft/50 text-taupe/50 line-through cursor-not-allowed"
                          : "border-sandBorder bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Add to Bag */}
          <div className="mt-8 flex items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-sandBorder bg-white px-2 py-1.5">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-2 text-ink hover:text-clay"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() =>
                  setQty((q) =>
                    selectedVariant ? Math.min(selectedVariant.stock_qty, q + 1) : q + 1
                  )
                }
                disabled={!selectedVariant || qty >= selectedVariant.stock_qty}
                className="p-2 text-ink hover:text-clay disabled:opacity-30"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToBag}
              disabled={!selectedVariant || selectedVariant.stock_qty === 0 || adding}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-ink py-3.5 px-6 text-xs font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-clay disabled:opacity-40 transition"
            >
              <ShoppingBag className="h-4 w-4" />
              {adding
                ? "Adding..."
                : selectedVariant?.stock_qty === 0
                  ? "Out of Stock"
                  : "Add to Bag"}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-sandBorder bg-white hover:border-ink transition"
              aria-label="Toggle wishlist"
            >
              <Heart className={`h-5 w-5 ${isSaved ? "fill-clay text-clay" : "text-ink"}`} />
            </button>
          </div>

          {/* Shipping Info Box */}
          <div className="mt-6 rounded-2xl border border-sandBorder bg-stoneSoft/60 p-4 space-y-2 text-xs text-taupe">
            <div className="flex items-center gap-2 text-ink font-medium">
              <Truck className="h-4 w-4 text-clay" />
              Cash on Delivery across Pakistan · Free above PKR 5,000
            </div>
            {selectedVariant && <p>SKU: {selectedVariant.sku}</p>}
          </div>

          {/* Material & Care */}
          <div className="mt-8 divide-y divide-sandBorder border-y border-sandBorder text-sm">
            {product.material && (
              <div className="py-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  Material &amp; Composition
                </h3>
                <p className="mt-1.5 text-taupe">{product.material}</p>
              </div>
            )}
            {product.care_instructions && (
              <div className="py-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  Care Instructions
                </h3>
                <p className="mt-1.5 text-taupe">{product.care_instructions}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-20 border-t border-sandBorder pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
              Customer Feedback
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-ink">
              Reviews ({reviews.length})
            </h2>

            {user ? (
              <form
                onSubmit={handleReviewSubmit}
                className="mt-6 rounded-2xl border border-sandBorder bg-white p-6 space-y-4"
              >
                <h3 className="text-sm font-semibold text-ink">Write a Review</h3>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-taupe mb-2">
                    Rating
                  </label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= rating ? "fill-clay text-clay" : "text-sandBorder"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Headline (optional)"
                  className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your thoughts on fit, fabric, or craftsmanship..."
                  className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-clay disabled:opacity-50 transition"
                >
                  {submittingReview ? "Posting..." : "Post Review"}
                </button>
              </form>
            ) : (
              <div className="mt-6 rounded-2xl border border-sandBorder bg-white p-6 text-sm text-taupe">
                <Link href="/login" className="font-semibold text-clay underline">
                  Sign in
                </Link>{" "}
                to share a review for this piece.
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-taupe py-6">
                No reviews yet. Be the first to share your thoughts on this piece.
              </p>
            ) : (
              reviews.map((r) => (
                <article
                  key={r.id}
                  className="rounded-2xl border border-sandBorder bg-white p-6 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink">{r.user_name}</span>
                      {r.is_verified_purchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sage/15 px-2.5 py-0.5 text-[11px] font-medium text-sage">
                          <CheckCircle2 className="h-3 w-3" /> Verified Buyer
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-taupe">
                      {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx < r.rating ? "fill-clay text-clay" : "text-sandBorder"
                        }`}
                      />
                    ))}
                  </div>
                  {r.title && <h4 className="text-sm font-semibold text-ink">{r.title}</h4>}
                  <p className="text-sm text-taupe leading-relaxed">{r.comment}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
