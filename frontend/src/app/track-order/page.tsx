"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Package, Search, Truck, XCircle } from "lucide-react";
import { apiFetch, formatPKR, resolveMediaUrl } from "@/lib/api";
import type { Order } from "@/lib/types";

const STEPS = ["pending", "confirmed", "packed", "shipped", "delivered"];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") || "");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<Order>("/orders/track", {
        method: "POST",
        auth: false,
        includeCartSession: false,
        body: JSON.stringify({ order_number: orderNumber.trim(), email: email.trim() }),
      });
      setOrder(res);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : "Order not found");
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="nsn-container py-14 max-w-3xl">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
          Order Status
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-ink">
          Track Your NSN Parcel
        </h1>
        <p className="mt-3 text-sm text-taupe">
          Enter your order number (e.g. NSN-20261206-A1B2) and the email used at checkout.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="mt-10 rounded-3xl border border-sandBorder bg-white p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-4"
      >
        <input
          type="text"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
          placeholder="Order Number (NSN-...)"
          className="sm:col-span-5 rounded-xl border border-sandBorder bg-ivory px-4 py-3 text-sm uppercase tracking-wider focus:border-ink focus:outline-none"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address"
          className="sm:col-span-5 rounded-xl border border-sandBorder bg-ivory px-4 py-3 text-sm focus:border-ink focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-ink py-3 px-4 text-xs font-semibold uppercase tracking-wider text-ivory hover:bg-clay transition"
        >
          <Search className="h-4 w-4" />
          {loading ? "..." : "Track"}
        </button>
      </form>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {order && (
        <div className="mt-8 rounded-3xl border border-sandBorder bg-white p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sandBorder pb-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-taupe">Order Number</p>
              <h2 className="font-serif text-2xl font-semibold text-ink">{order.order_number}</h2>
              <p className="text-xs text-taupe mt-0.5">
                Placed on {new Date(order.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-full bg-stoneSoft px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink">
                {order.status}
              </span>
              {order.tracking_number && (
                <p className="mt-1.5 text-xs text-taupe">
                  Courier Tracking: <strong className="text-ink">{order.tracking_number}</strong>
                </p>
              )}
            </div>
          </div>

          {/* Progress Stepper */}
          {order.status === "cancelled" ? (
            <div className="flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-800">
              <XCircle className="h-5 w-5 flex-shrink-0" />
              This order has been cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2">
              {STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div key={step} className="flex flex-col items-center text-center">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${
                        done
                          ? "border-ink bg-ink text-ivory"
                          : "border-sandBorder bg-ivory text-taupe"
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : idx + 1}
                    </div>
                    <span
                      className={`mt-2 text-[11px] uppercase tracking-wider ${
                        done ? "font-semibold text-ink" : "text-taupe"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Items */}
          <div className="space-y-3 border-t border-sandBorder pt-6">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              <Package className="h-4 w-4 text-clay" /> Pieces in This Order
            </h3>
            <ul className="divide-y divide-sandBorder">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={resolveMediaUrl(item.product_image)}
                      alt={item.product_name}
                      className="h-14 w-12 rounded-lg object-cover bg-stoneSoft"
                    />
                    <div>
                      <p className="text-sm font-medium text-ink">{item.product_name}</p>
                      <p className="text-xs text-taupe">
                        {item.color_name} · {item.size} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-ink">
                    {formatPKR(item.line_total)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-sandBorder pt-6 text-sm">
            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink mb-2">
                <Truck className="h-4 w-4 text-clay" /> Shipping To
              </h4>
              <p className="font-medium text-ink">{order.shipping_address.recipient_name}</p>
              <p className="text-taupe">{order.shipping_address.line1}</p>
              <p className="text-taupe">
                {order.shipping_address.city}, {order.shipping_address.country || "Pakistan"}
              </p>
              <p className="text-xs text-taupe mt-1">{order.shipping_address.phone}</p>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-taupe">
                <span>Subtotal</span>
                <span>{formatPKR(order.subtotal)}</span>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between text-sage">
                  <span>Discount ({order.promo_code_text})</span>
                  <span>- {formatPKR(order.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-taupe">
                <span>Delivery</span>
                <span>{formatPKR(order.shipping_fee)}</span>
              </div>
              <div className="flex justify-between border-t border-sandBorder pt-2 font-semibold text-ink">
                <span>Total ({order.currency})</span>
                <span>{formatPKR(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="nsn-container py-16 text-center text-sm text-taupe">
          Loading tracker...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
