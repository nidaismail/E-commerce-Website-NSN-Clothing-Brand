"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { apiFetch, formatPKR, resolveMediaUrl } from "@/lib/api";
import type { PromoPreview } from "@/lib/types";

export default function CartPage() {
  const { cart, updateCartItem, removeCartItem, notify } = useStore();
  const [promoCode, setPromoCode] = useState("");
  const [promoPreview, setPromoPreview] = useState<PromoPreview | null>(null);
  const [applying, setApplying] = useState(false);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    setApplying(true);
    try {
      const res = await apiFetch<PromoPreview>("/cart/apply-promo", {
        method: "POST",
        body: JSON.stringify({ code: promoCode.trim() }),
      });
      setPromoPreview(res);
      notify(`Promo ${res.code} applied!`);
    } catch (err) {
      setPromoPreview(null);
      notify(err instanceof Error ? err.message : "Invalid promo code", "error");
    } finally {
      setApplying(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="nsn-container py-24 text-center">
        <ShoppingBag className="mx-auto h-14 w-14 text-sandBorder" />
        <h1 className="mt-4 font-serif text-4xl font-medium text-ink">Your Bag is Empty</h1>
        <p className="mt-2 text-sm text-taupe">
          Discover modern women&apos;s wear, handmade purses, and sweaters crafted in small batches.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-clay transition"
        >
          Continue Shopping <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const finalTotal = promoPreview ? promoPreview.total : cart.total;

  return (
    <div className="nsn-container py-12">
      <h1 className="font-serif text-4xl sm:text-5xl font-medium text-ink">Shopping Bag</h1>
      <p className="mt-2 text-sm text-taupe">{cart.item_count} item(s) in your bag</p>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row gap-5 rounded-2xl border border-sandBorder bg-white p-5"
            >
              <Link
                href={`/products/${item.product_slug}`}
                className="h-32 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-stoneSoft"
              >
                <img
                  src={resolveMediaUrl(item.product_image)}
                  alt={item.product_name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link
                      href={`/products/${item.product_slug}`}
                      className="font-serif text-xl font-medium text-ink hover:text-clay"
                    >
                      {item.product_name}
                    </Link>
                    <p className="mt-1 text-xs text-taupe">
                      Color: {item.color_name} · Size: {item.size} · SKU: {item.sku}
                    </p>
                    <p className="mt-1 text-sm font-medium text-ink">
                      {formatPKR(item.unit_price)} each
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeCartItem(item.id)}
                    className="rounded-full p-2 text-taupe hover:bg-stoneSoft hover:text-red-700 transition"
                    aria-label="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-sandBorder bg-ivory">
                    <button
                      type="button"
                      onClick={() => {
                        setPromoPreview(null);
                        updateCartItem(item.id, item.quantity - 1);
                      }}
                      className="p-2 text-ink hover:text-clay"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPromoPreview(null);
                        updateCartItem(item.id, item.quantity + 1);
                      }}
                      disabled={item.quantity >= item.stock_qty}
                      className="p-2 text-ink hover:text-clay disabled:opacity-30"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="text-base font-semibold text-ink">
                    {formatPKR(item.line_total)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-sandBorder bg-white p-6 space-y-5">
            <h2 className="font-serif text-2xl font-medium text-ink">Order Summary</h2>

            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-taupe" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Promo code (e.g. NSN10)"
                  className="w-full rounded-full border border-sandBorder bg-ivory pl-10 pr-4 py-2.5 text-xs uppercase tracking-wider focus:border-ink focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={applying}
                className="rounded-full border border-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink hover:bg-ink hover:text-ivory transition"
              >
                Apply
              </button>
            </form>

            <div className="space-y-3 border-t border-sandBorder pt-4 text-sm">
              <div className="flex justify-between text-taupe">
                <span>Subtotal</span>
                <span className="font-medium text-ink">{formatPKR(cart.subtotal)}</span>
              </div>
              {promoPreview && (
                <div className="flex justify-between text-sage font-medium">
                  <span>Discount ({promoPreview.code})</span>
                  <span>- {formatPKR(promoPreview.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-taupe">
                <span>Shipping</span>
                <span className="font-medium text-ink">
                  {Number(cart.shipping_fee) === 0 ? "Complimentary" : formatPKR(cart.shipping_fee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-sandBorder pt-3 text-base font-semibold text-ink">
                <span>Total</span>
                <span>{formatPKR(finalTotal)}</span>
              </div>
            </div>

            <Link
              href={
                promoPreview
                  ? `/checkout?promo=${encodeURIComponent(promoPreview.code)}`
                  : "/checkout"
              }
              className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-clay transition"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
