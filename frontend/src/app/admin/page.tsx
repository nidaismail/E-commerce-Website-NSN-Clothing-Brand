"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  FolderTree,
  LayoutDashboard,
  Package,
  Plus,
  ShoppingCart,
  Tag,
  Upload,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { apiFetch, formatPKR, resolveMediaUrl } from "@/lib/api";
import type {
  AdminStats,
  Category,
  Order,
  ProductSummary,
  PromoCode,
} from "@/lib/types";

const ORDER_STATUSES = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"];

export default function AdminDashboardPage() {
  const { user, authLoading, notify } = useStore();
  const [tab, setTab] = useState<"overview" | "products" | "orders" | "categories" | "promos">(
    "overview"
  );

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);

  // Create Product Form
  const [showProdForm, setShowProdForm] = useState(false);
  const [pName, setPName] = useState("");
  const [pCategoryId, setPCategoryId] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pMaterial, setPMaterial] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pHandmade, setPHandmade] = useState(true);
  const [pSku, setPSku] = useState("");
  const [pSize, setPSize] = useState("M");
  const [pColor, setPColor] = useState("Ivory");
  const [pColorHex, setPColorHex] = useState("#EFE9DC");
  const [pStock, setPStock] = useState("10");

  // Create Category Form
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Create Promo Form
  const [promoCode, setPromoCode] = useState("");
  const [promoType, setPromoType] = useState<"percent" | "fixed">("percent");
  const [promoValue, setPromoValue] = useState("15");
  const [promoMin, setPromoMin] = useState("3000");

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, p, c, o, pr] = await Promise.all([
        apiFetch<AdminStats>("/admin/stats"),
        apiFetch<ProductSummary[]>("/admin/products"),
        apiFetch<Category[]>("/categories?include_inactive=true"),
        apiFetch<Order[]>("/admin/orders"),
        apiFetch<PromoCode[]>("/admin/promo-codes"),
      ]);
      setStats(s);
      setProducts(p);
      setCategories(c);
      setOrders(o);
      setPromos(pr);
      if (c[0] && !pCategoryId) setPCategoryId(c[0].id);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load admin data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user?.role === "admin") {
      loadAll();
    } else if (!authLoading) {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user]);

  if (authLoading || loading) {
    return (
      <div className="nsn-container py-20 text-center text-sm text-taupe">
        Loading NSN Studio Admin...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="nsn-container py-20 max-w-md text-center">
        <div className="rounded-3xl border border-sandBorder bg-white p-10">
          <h1 className="font-serif text-3xl text-ink">Admin Access Required</h1>
          <p className="mt-2 text-sm text-taupe">
            Please sign in with an NSN admin account (e.g. admin@nsn.pk) to manage inventory and
            orders.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-full bg-ink px-7 py-3 text-xs font-semibold uppercase tracking-wider text-ivory"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/admin/products", {
        method: "POST",
        body: JSON.stringify({
          category_id: pCategoryId,
          name: pName,
          description: pDesc,
          base_price: Number(pPrice),
          material: pMaterial || null,
          is_handmade: pHandmade,
          is_featured: true,
          variants: [
            {
              sku: pSku || `NSN-${Date.now().toString().slice(-5)}`,
              size: pSize,
              color_name: pColor,
              color_hex: pColorHex,
              stock_qty: Number(pStock),
            },
          ],
          images: [{ url: "/images/womens-wear.png", is_primary: true }],
        }),
      });
      notify("Product created");
      setShowProdForm(false);
      setPName("");
      setPPrice("");
      setPSku("");
      setPDesc("");
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not create product", "error");
    }
  };

  const handleImageUpload = async (productId: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    form.append("is_primary", "true");
    try {
      await apiFetch(`/admin/products/${productId}/images`, {
        method: "POST",
        body: form,
      });
      notify("Image uploaded");
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload failed", "error");
    }
  };

  const handleOrderStatus = async (orderId: string, status: string, trackingNumber?: string) => {
    try {
      const updated = await apiFetch<Order>(`/admin/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, tracking_number: trackingNumber }),
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      notify(`Order ${updated.order_number} marked as ${status}`);
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/admin/categories", {
        method: "POST",
        body: JSON.stringify({ name: catName, description: catDesc || null }),
      });
      setCatName("");
      setCatDesc("");
      notify("Category created");
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create category", "error");
    }
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/admin/promo-codes", {
        method: "POST",
        body: JSON.stringify({
          code: promoCode,
          discount_type: promoType,
          discount_value: Number(promoValue),
          min_order_amount: Number(promoMin),
        }),
      });
      setPromoCode("");
      notify("Promo code created");
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create promo", "error");
    }
  };

  const togglePromo = async (promo: PromoCode) => {
    try {
      const updated = await apiFetch<PromoCode>(`/admin/promo-codes/${promo.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !promo.is_active }),
      });
      setPromos((prev) => prev.map((p) => (p.id === promo.id ? updated : p)));
      notify(`Promo ${updated.code} ${updated.is_active ? "activated" : "paused"}`);
    } catch {
      notify("Failed to update promo", "error");
    }
  };

  return (
    <div className="nsn-container py-12">
      <div className="border-b border-sandBorder pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
            NSN Studio Operations
          </p>
          <h1 className="mt-1 font-serif text-4xl font-medium text-ink">Admin Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["overview", "Overview", LayoutDashboard],
              ["products", `Products (${products.length})`, Package],
              ["orders", `Orders (${orders.length})`, ShoppingCart],
              ["categories", "Categories", FolderTree],
              ["promos", "Promo Codes", Tag],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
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
      </div>

      {/* Overview Tab */}
      {tab === "overview" && stats && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-3xl border border-sandBorder bg-white p-6">
              <p className="text-xs uppercase tracking-wider text-taupe">Total Revenue</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-ink">
                {formatPKR(stats.total_revenue)}
              </p>
            </div>
            <div className="rounded-3xl border border-sandBorder bg-white p-6">
              <p className="text-xs uppercase tracking-wider text-taupe">Total Orders</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-ink">
                {stats.total_orders}
              </p>
              <p className="mt-1 text-xs text-clay">{stats.pending_orders} pending</p>
            </div>
            <div className="rounded-3xl border border-sandBorder bg-white p-6">
              <p className="text-xs uppercase tracking-wider text-taupe">Active Products</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-ink">
                {stats.total_products}
              </p>
            </div>
            <div className="rounded-3xl border border-sandBorder bg-white p-6">
              <p className="text-xs uppercase tracking-wider text-taupe">Customers</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-ink">
                {stats.total_customers}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-sandBorder bg-white p-6">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-medium text-ink">
              <AlertTriangle className="h-5 w-5 text-clay" /> Low Stock Alerts (≤ 5 left)
            </h2>
            {stats.low_stock_variants.length === 0 ? (
              <p className="mt-4 text-sm text-taupe">All variants are comfortably stocked.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-sandBorder text-xs uppercase tracking-wider text-taupe">
                    <tr>
                      <th className="py-2.5">Product</th>
                      <th className="py-2.5">SKU</th>
                      <th className="py-2.5">Variant</th>
                      <th className="py-2.5">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sandBorder/60">
                    {stats.low_stock_variants.map((v) => (
                      <tr key={v.variant_id}>
                        <td className="py-3 font-medium text-ink">{v.product_name}</td>
                        <td className="py-3 text-taupe">{v.sku}</td>
                        <td className="py-3 text-taupe">
                          {v.color_name} / {v.size}
                        </td>
                        <td className="py-3 font-semibold text-clay">{v.stock_qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Products Tab */}
      {tab === "products" && (
        <div className="mt-8 space-y-6">
          <button
            type="button"
            onClick={() => setShowProdForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory hover:bg-clay transition"
          >
            <Plus className="h-4 w-4" /> Add New Piece
          </button>

          {showProdForm && (
            <form
              onSubmit={handleCreateProduct}
              className="rounded-3xl border border-sandBorder bg-white p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Product Name *"
                className="sm:col-span-2 rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <select
                value={pCategoryId}
                onChange={(e) => setPCategoryId(e.target.value)}
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                placeholder="Price (PKR) *"
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                value={pMaterial}
                onChange={(e) => setPMaterial(e.target.value)}
                placeholder="Material (e.g. Merino Wool)"
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <label className="flex items-center gap-2 text-sm text-ink px-2">
                <input
                  type="checkbox"
                  checked={pHandmade}
                  onChange={(e) => setPHandmade(e.target.checked)}
                  className="accent-ink"
                />
                Handmade Piece
              </label>
              <textarea
                rows={2}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                placeholder="Description..."
                className="sm:col-span-3 rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                value={pSku}
                onChange={(e) => setPSku(e.target.value)}
                placeholder="Initial Variant SKU"
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                value={pSize}
                onChange={(e) => setPSize(e.target.value)}
                placeholder="Size (S / M / One Size)"
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={pColor}
                  onChange={(e) => setPColor(e.target.value)}
                  placeholder="Color"
                  className="flex-1 rounded-xl border border-sandBorder bg-ivory px-3 py-2.5 text-sm"
                />
                <input
                  type="color"
                  value={pColorHex}
                  onChange={(e) => setPColorHex(e.target.value)}
                  className="h-10 w-10 rounded-lg border border-sandBorder bg-ivory p-1"
                />
                <input
                  type="number"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  placeholder="Stock"
                  className="w-20 rounded-xl border border-sandBorder bg-ivory px-3 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-3 flex gap-3">
                <button
                  type="submit"
                  className="rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory"
                >
                  Save Product
                </button>
                <button
                  type="button"
                  onClick={() => setShowProdForm(false)}
                  className="rounded-full border border-sandBorder px-5 py-2.5 text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-3xl border border-sandBorder bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sandBorder bg-stoneSoft/60 text-xs uppercase tracking-wider text-taupe">
                <tr>
                  <th className="p-4">Piece</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Photo Upload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sandBorder/60">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveMediaUrl(p.primary_image)}
                          alt={p.name}
                          className="h-12 w-10 rounded-lg object-cover bg-stoneSoft"
                        />
                        <div>
                          <Link
                            href={`/products/${p.slug}`}
                            className="font-medium text-ink hover:text-clay"
                          >
                            {p.name}
                          </Link>
                          {p.is_handmade && (
                            <span className="ml-2 rounded-full bg-clay/10 px-2 py-0.5 text-[10px] font-semibold text-clay">
                              Handmade
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-taupe">{p.category_name}</td>
                    <td className="p-4 font-semibold text-ink">{formatPKR(p.base_price)}</td>
                    <td className="p-4">
                      <span
                        className={`font-semibold ${
                          p.total_stock <= 5 ? "text-clay" : "text-sage"
                        }`}
                      >
                        {p.total_stock}
                      </span>
                    </td>
                    <td className="p-4">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sandBorder px-3 py-1.5 text-xs font-medium text-ink hover:border-ink">
                        <Upload className="h-3.5 w-3.5" />
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleImageUpload(p.id, f);
                          }}
                        />
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="mt-8 space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-3xl border border-sandBorder bg-white p-12 text-center text-sm text-taupe">
              No orders placed yet.
            </div>
          ) : (
            orders.map((o) => (
              <div
                key={o.id}
                className="rounded-3xl border border-sandBorder bg-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-xl font-semibold text-ink">
                      {o.order_number}
                    </span>
                    <span className="rounded-full bg-stoneSoft px-3 py-0.5 text-xs font-semibold uppercase text-ink">
                      {o.status}
                    </span>
                  </div>
                  <p className="text-xs text-taupe">
                    {o.shipping_address.recipient_name} · {o.shipping_address.city} ·{" "}
                    {o.shipping_address.phone}
                  </p>
                  <p className="text-sm font-semibold text-ink">
                    {formatPKR(o.total)} ({o.items.length} item(s)) · COD ({o.payment_status})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={o.status}
                    onChange={(e) => handleOrderStatus(o.id, e.target.value, o.tracking_number || undefined)}
                    className="rounded-full border border-sandBorder bg-ivory px-4 py-2 text-xs font-semibold uppercase text-ink"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Categories Tab */}
      {tab === "categories" && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateCategory}
            className="lg:col-span-5 rounded-3xl border border-sandBorder bg-white p-6 space-y-4 self-start"
          >
            <h2 className="font-serif text-2xl font-medium text-ink">New Category</h2>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Category Name (e.g. Shawls & Wraps)"
              className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
            />
            <textarea
              rows={2}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Short description"
              className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory"
            >
              Add Category
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {categories.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-sandBorder bg-white p-5 flex items-center justify-between"
              >
                <div>
                  <p className="font-serif text-xl font-medium text-ink">{c.name}</p>
                  <p className="text-xs text-taupe">/{c.slug}</p>
                </div>
                <span className="rounded-full bg-stoneSoft px-3 py-1 text-xs font-medium text-ink">
                  {c.product_count} products
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Promo Codes Tab */}
      {tab === "promos" && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreatePromo}
            className="lg:col-span-5 rounded-3xl border border-sandBorder bg-white p-6 space-y-4 self-start"
          >
            <h2 className="font-serif text-2xl font-medium text-ink">Create Promo Code</h2>
            <input
              type="text"
              required
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              placeholder="Code (e.g. WINTER15)"
              className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm uppercase"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={promoType}
                onChange={(e) => setPromoType(e.target.value as "percent" | "fixed")}
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              >
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed (PKR)</option>
              </select>
              <input
                type="number"
                required
                value={promoValue}
                onChange={(e) => setPromoValue(e.target.value)}
                placeholder="Value"
                className="rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
              />
            </div>
            <input
              type="number"
              value={promoMin}
              onChange={(e) => setPromoMin(e.target.value)}
              placeholder="Minimum Order (PKR)"
              className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory"
            >
              Create Code
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {promos.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-sandBorder bg-white p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold tracking-wider text-ink">{p.code}</p>
                  <p className="text-xs text-taupe">
                    {p.discount_type === "percent"
                      ? `${p.discount_value}% off`
                      : `${formatPKR(p.discount_value)} off`}{" "}
                    · Min order {formatPKR(p.min_order_amount)} · Used {p.used_count}x
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => togglePromo(p)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                    p.is_active
                      ? "bg-sage/15 text-sage hover:bg-sage/25"
                      : "bg-stoneSoft text-taupe hover:bg-sandBorder"
                  }`}
                >
                  {p.is_active ? "Active" : "Paused"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
