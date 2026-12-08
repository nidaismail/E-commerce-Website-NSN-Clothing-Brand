"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MapPin, ShieldCheck, Tag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { apiFetch, formatPKR, resolveMediaUrl } from "@/lib/api";
import type { Address, Order, PromoPreview } from "@/lib/types";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { user, cart, refreshCart, notify } = useStore();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("new");

  const [email, setEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("Lahore");
  const [stateProvince, setStateProvince] = useState("Punjab");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");

  const [promoCode, setPromoCode] = useState(searchParams.get("promo") || "");
  const [promoPreview, setPromoPreview] = useState<PromoPreview | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setEmail(user.email);
      setRecipientName(user.full_name);
      if (user.phone) setPhone(user.phone);
      apiFetch<Address[]>("/addresses")
        .then((list) => {
          setAddresses(list);
          const def = list.find((a) => a.is_default) || list[0];
          if (def) setSelectedAddressId(def.id);
        })
        .catch(() => {});
    }
  }, [user]);

  const applyPromo = async () => {
    if (!promoCode.trim()) return;
    try {
      const res = await apiFetch<PromoPreview>("/cart/apply-promo", {
        method: "POST",
        body: JSON.stringify({ code: promoCode.trim() }),
      });
      setPromoPreview(res);
      notify(`Promo ${res.code} applied`);
    } catch (err) {
      setPromoPreview(null);
      notify(err instanceof Error ? err.message : "Invalid promo code", "error");
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        payment_method: "cod",
        promo_code: promoPreview ? promoPreview.code : promoCode.trim() || null,
        notes: notes.trim() || null,
      };

      if (user && selectedAddressId !== "new") {
        payload.address_id = selectedAddressId;
      } else {
        payload.guest_email = email.trim();
        payload.shipping_address = {
          recipient_name: recipientName.trim(),
          phone: phone.trim(),
          line1: line1.trim(),
          line2: line2.trim() || null,
          city: city.trim(),
          state: stateProvince.trim() || null,
          postal_code: postalCode.trim() || null,
          country: "Pakistan",
        };
      }

      const order = await apiFetch<Order>("/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setCompletedOrder(order);
      await refreshCart();
      notify("Order placed successfully!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not place order", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="nsn-container py-16 max-w-2xl">
        <div className="rounded-3xl border border-sandBorder bg-white p-8 sm:p-12 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-sage" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-clay">
            Thank You for Choosing NSN
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-ink">
            Order Confirmed
          </h1>
          <p className="mt-3 text-sm text-taupe">
            Your order <strong className="text-ink">{completedOrder.order_number}</strong> has been
            received and will be prepared with care.
          </p>

          <div className="mt-8 rounded-2xl bg-stoneSoft/70 p-6 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-taupe">Order Number</span>
              <span className="font-semibold text-ink">{completedOrder.order_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-taupe">Payment Method</span>
              <span className="font-semibold uppercase text-ink">
                Cash on Delivery ({completedOrder.currency})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-taupe">Total Payable</span>
              <span className="font-semibold text-ink">{formatPKR(completedOrder.total)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={`/track-order?order=${encodeURIComponent(completedOrder.order_number)}`}
              className="rounded-full bg-ink px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-clay transition"
            >
              Track Order
            </Link>
            <Link
              href="/shop"
              className="rounded-full border border-ink px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink hover:bg-stoneSoft transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="nsn-container py-20 text-center">
        <h1 className="font-serif text-3xl text-ink">Your Bag is Empty</h1>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  const finalTotal = promoPreview ? promoPreview.total : cart.total;

  return (
    <div className="nsn-container py-12">
      <h1 className="font-serif text-4xl sm:text-5xl font-medium text-ink">Checkout</h1>
      <p className="mt-2 text-sm text-taupe">Cash on Delivery across Pakistan (PKR)</p>

      <form onSubmit={handlePlaceOrder} className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-8">
          <section className="rounded-3xl border border-sandBorder bg-white p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-clay" />
              <h2 className="font-serif text-2xl font-medium text-ink">Shipping Details</h2>
            </div>

            {user && addresses.length > 0 && (
              <div className="space-y-2.5">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                      selectedAddressId === addr.id
                        ? "border-ink bg-ivory"
                        : "border-sandBorder hover:border-ink/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="savedAddress"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1 accent-ink"
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-ink">
                        {addr.label} — {addr.recipient_name}
                      </p>
                      <p className="text-taupe">
                        {addr.line1}
                        {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}
                      </p>
                      <p className="text-xs text-taupe mt-0.5">{addr.phone}</p>
                    </div>
                  </label>
                ))}
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-sm transition ${
                    selectedAddressId === "new"
                      ? "border-ink bg-ivory font-semibold"
                      : "border-sandBorder"
                  }`}
                >
                  <input
                    type="radio"
                    name="savedAddress"
                    checked={selectedAddressId === "new"}
                    onChange={() => setSelectedAddressId("new")}
                    className="accent-ink"
                  />
                  Deliver to a different address
                </label>
              </div>
            )}

            {(!user || selectedAddressId === "new") && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {!user && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
                      Email (for order tracking) *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
                    Recipient Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Ayesha Khan"
                    className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="House / Flat, Street, Sector or Block"
                    className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
                    Apartment / Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
                    Province / State
                  </label>
                  <input
                    type="text"
                    value={stateProvince}
                    onChange={(e) => setStateProvince(e.target.value)}
                    className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
                Delivery Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any delivery timing or gift note..."
                className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm focus:border-ink focus:outline-none"
              />
            </div>
          </section>

          <section className="rounded-3xl border border-sandBorder bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-clay" />
              <h2 className="font-serif text-2xl font-medium text-ink">Payment Method</h2>
            </div>
            <div className="mt-4 rounded-2xl border border-ink bg-ivory p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-ink">Cash on Delivery (COD)</p>
                <p className="text-xs text-taupe">Pay in PKR when your NSN parcel arrives.</p>
              </div>
              <span className="rounded-full bg-ink px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ivory">
                Selected
              </span>
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-sandBorder bg-white p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl font-medium text-ink">Your Order</h2>

            <ul className="divide-y divide-sandBorder max-h-72 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <img
                    src={resolveMediaUrl(item.product_image)}
                    alt={item.product_name}
                    className="h-16 w-12 rounded-lg object-cover bg-stoneSoft"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{item.product_name}</p>
                    <p className="text-xs text-taupe">
                      {item.color_name} · {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-ink">
                    {formatPKR(item.line_total)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex gap-2 pt-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-taupe" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Promo code (NSN10)"
                  className="w-full rounded-full border border-sandBorder bg-ivory pl-10 pr-4 py-2 text-xs uppercase tracking-wider focus:border-ink focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={applyPromo}
                className="rounded-full border border-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-ink hover:text-ivory transition"
              >
                Apply
              </button>
            </div>

            <div className="space-y-2.5 border-t border-sandBorder pt-4 text-sm">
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
                <span>Delivery</span>
                <span className="font-medium text-ink">
                  {Number(cart.shipping_fee) === 0 ? "Complimentary" : formatPKR(cart.shipping_fee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-sandBorder pt-3 text-base font-semibold text-ink">
                <span>Total (PKR)</span>
                <span>{formatPKR(finalTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-ink py-4 text-xs font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-clay disabled:opacity-50 transition"
            >
              {submitting ? "Placing Order..." : `Confirm Order · ${formatPKR(finalTotal)}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="nsn-container py-16 text-center text-sm text-taupe">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
