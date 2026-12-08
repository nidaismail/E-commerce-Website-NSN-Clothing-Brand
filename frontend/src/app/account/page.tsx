"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Heart, LogOut, MapPin, Package, Plus, Trash2, User as UserIcon } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { apiFetch, formatPKR } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import type { Address, Order, WishlistItem } from "@/lib/types";

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, authLoading, logout, notify } = useStore();
  const [tab, setTab] = useState(searchParams.get("tab") || "orders");

  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);

  // Address form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [recipient, setRecipient] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("Lahore");

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    apiFetch<Order[]>("/orders").then(setOrders).catch(() => {});
    apiFetch<Address[]>("/addresses").then(setAddresses).catch(() => {});
    apiFetch<WishlistItem[]>("/wishlist").then(setWishlist).catch(() => {});
  }, [user]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await apiFetch<Address>("/addresses", {
        method: "POST",
        body: JSON.stringify({
          label: addrLabel,
          recipient_name: recipient,
          phone,
          line1,
          city,
          country: "Pakistan",
          is_default: addresses.length === 0,
        }),
      });
      setAddresses((prev) => [created, ...prev]);
      setShowAddrForm(false);
      setRecipient("");
      setPhone("");
      setLine1("");
      notify("Address saved");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save address", "error");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await apiFetch(`/addresses/${id}`, { method: "DELETE" });
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      notify("Address deleted");
    } catch {
      notify("Could not delete address", "error");
    }
  };

  if (authLoading || !user) {
    return <div className="nsn-container py-20 text-center text-sm text-taupe">Loading account...</div>;
  }

  return (
    <div className="nsn-container py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sandBorder pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
            Member Profile
          </p>
          <h1 className="mt-1 font-serif text-4xl font-medium text-ink">
            Hello, {user.full_name}
          </h1>
          <p className="text-sm text-taupe">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="rounded-full bg-clay px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-clayDark transition"
            >
              Open Admin Panel
            </Link>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="inline-flex items-center gap-2 rounded-full border border-sandBorder bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink hover:border-ink transition"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {[
          { id: "orders", label: `Orders (${orders.length})`, icon: Package },
          { id: "addresses", label: `Addresses (${addresses.length})`, icon: MapPin },
          { id: "wishlist", label: `Wishlist (${wishlist.length})`, icon: Heart },
          { id: "profile", label: "Profile", icon: UserIcon },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
              tab === id
                ? "bg-ink text-ivory"
                : "border border-sandBorder bg-white text-ink hover:border-ink"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="mt-8 space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-3xl border border-sandBorder bg-white p-12 text-center">
              <p className="font-serif text-2xl text-ink">No orders yet</p>
              <Link
                href="/shop"
                className="mt-4 inline-block rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-3xl border border-sandBorder bg-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sandBorder pb-4">
                  <div>
                    <p className="font-serif text-xl font-semibold text-ink">
                      {order.order_number}
                    </p>
                    <p className="text-xs text-taupe">
                      {new Date(order.created_at).toLocaleString()} · {order.items.length} item(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-stoneSoft px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-ink">
                      {order.status}
                    </span>
                    <span className="text-base font-semibold text-ink">
                      {formatPKR(order.total)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-taupe">
                  <span>
                    Delivering to: {order.shipping_address.line1}, {order.shipping_address.city}
                  </span>
                  {order.tracking_number && (
                    <span>
                      Tracking: <strong className="text-ink">{order.tracking_number}</strong>
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Addresses Tab */}
      {tab === "addresses" && (
        <div className="mt-8 space-y-6">
          <button
            type="button"
            onClick={() => setShowAddrForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory hover:bg-clay transition"
          >
            <Plus className="h-4 w-4" /> Add New Address
          </button>

          {showAddrForm && (
            <form
              onSubmit={handleAddAddress}
              className="rounded-3xl border border-sandBorder bg-white p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl"
            >
              <input
                type="text"
                required
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder="Label (Home / Office)"
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Recipient Name"
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone (+92 300 ...)"
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="Street Address"
                className="sm:col-span-2 rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <div className="sm:col-span-2 flex gap-3">
                <button
                  type="submit"
                  className="rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory"
                >
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddrForm(false)}
                  className="rounded-full border border-sandBorder px-5 py-2.5 text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="rounded-2xl border border-sandBorder bg-white p-5 flex justify-between gap-4"
              >
                <div className="text-sm space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink">{addr.label}</span>
                    {addr.is_default && (
                      <span className="rounded-full bg-sage/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-sage">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-ink">{addr.recipient_name}</p>
                  <p className="text-taupe">
                    {addr.line1}, {addr.city}, {addr.country}
                  </p>
                  <p className="text-xs text-taupe">{addr.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="self-start text-taupe hover:text-red-700"
                  aria-label="Delete address"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === "wishlist" && (
        <div className="mt-8">
          {wishlist.length === 0 ? (
            <div className="rounded-3xl border border-sandBorder bg-white p-12 text-center">
              <p className="font-serif text-2xl text-ink">No saved pieces yet</p>
              <Link
                href="/shop"
                className="mt-4 inline-block rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory"
              >
                Explore NSN
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlist.map((w) => (
                <ProductCard key={w.id} product={w.product} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {tab === "profile" && (
        <div className="mt-8 max-w-lg rounded-3xl border border-sandBorder bg-white p-6 space-y-3 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-taupe">Full Name</p>
            <p className="font-medium text-ink">{user.full_name}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-taupe">Email</p>
            <p className="font-medium text-ink">{user.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-taupe">Phone</p>
            <p className="font-medium text-ink">{user.phone || "Not set"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-taupe">Role</p>
            <p className="font-medium uppercase text-clay">{user.role}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="nsn-container py-16 text-center text-sm text-taupe">
          Loading account...
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
