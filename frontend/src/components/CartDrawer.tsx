"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPKR, resolveMediaUrl } from "@/lib/api";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartItem, removeCartItem } = useStore();

  if (!cartOpen) return null;

  const subtotal = Number(cart?.subtotal ?? 0);
  const threshold = Number(cart?.free_shipping_threshold ?? 5000);
  const remaining = Math.max(0, threshold - subtotal);
  const progress = Math.min(100, (subtotal / threshold) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-sandBorder px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-ink" />
            <h2 className="font-serif text-2xl font-semibold tracking-wide">Your Bag</h2>
            <span className="text-xs text-taupe">({cart?.item_count ?? 0})</span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="rounded-full p-1.5 text-taupe hover:bg-stoneSoft hover:text-ink transition"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping meter */}
        <div className="border-b border-sandBorder bg-stoneSoft/70 px-6 py-3">
          <div className="flex items-center gap-2 text-xs text-ink">
            <Truck className="h-4 w-4 text-clay" />
            {remaining > 0 ? (
              <span>
                Add <strong>{formatPKR(remaining)}</strong> more for complimentary delivery
              </span>
            ) : (
              <span className="font-medium text-sage">
                You unlocked complimentary delivery across Pakistan!
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sandBorder">
            <div
              className="h-full rounded-full bg-clay transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {!cart || cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-12 w-12 text-sandBorder mb-4" />
              <p className="font-serif text-xl text-ink">Your bag is currently empty</p>
              <p className="mt-1 text-sm text-taupe">
                Explore NSN women&apos;s wear, handmade purses, and cozy knit sweaters.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="mt-6 rounded-full bg-ink px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-ivory hover:bg-clay transition"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-sandBorder">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <Link
                    href={`/products/${item.product_slug}`}
                    onClick={() => setCartOpen(false)}
                    className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-stoneSoft"
                  >
                    <img
                      src={resolveMediaUrl(item.product_image)}
                      alt={item.product_name}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.product_slug}`}
                          onClick={() => setCartOpen(false)}
                          className="text-sm font-medium text-ink hover:text-clay transition line-clamp-1"
                        >
                          {item.product_name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeCartItem(item.id)}
                          className="text-taupe hover:text-red-700 transition"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-taupe">
                        {item.color_name} · Size {item.size}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-sandBorder bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartItem(item.id, item.quantity - 1)}
                          className="p-1.5 text-ink hover:text-clay transition"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartItem(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock_qty}
                          className="p-1.5 text-ink hover:text-clay disabled:opacity-30 transition"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-ink">
                        {formatPKR(item.line_total)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals */}
        {cart && cart.items.length > 0 && (
          <div className="border-t border-sandBorder bg-white px-6 py-5 space-y-3">
            <div className="flex justify-between text-sm text-taupe">
              <span>Subtotal</span>
              <span className="font-medium text-ink">{formatPKR(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-taupe">
              <span>Delivery</span>
              <span className="font-medium text-ink">
                {Number(cart.shipping_fee) === 0 ? "Complimentary" : formatPKR(cart.shipping_fee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-sandBorder pt-3 text-base font-semibold text-ink">
              <span>Estimated Total</span>
              <span>{formatPKR(cart.total)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="rounded-full border border-ink py-3 text-center text-xs font-medium uppercase tracking-[0.14em] text-ink hover:bg-stoneSoft transition"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="rounded-full bg-ink py-3 text-center text-xs font-medium uppercase tracking-[0.14em] text-ivory hover:bg-clay transition"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
