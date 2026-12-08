"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Menu, Search, ShieldCheck, ShoppingBag, User as UserIcon, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const NAV_LINKS = [
  { href: "/shop", label: "Shop All" },
  { href: "/shop?category=womens-wear", label: "Women's Wear" },
  { href: "/shop?category=handmade-purses", label: "Handmade Purses" },
  { href: "/shop?category=sweaters", label: "Sweaters" },
  { href: "/track-order", label: "Track Order" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cart, wishlistIds, setCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sandBorder/80 bg-ivory/95 backdrop-blur-md">
      {/* Top Announcement Bar */}
      <div className="bg-ink text-ivory text-[11px] tracking-[0.16em] uppercase text-center py-2 px-4">
        Complimentary Delivery Across Pakistan on Orders Above PKR 5,000 &nbsp;·&nbsp; Use Code{" "}
        <span className="font-semibold text-[#E8C5B0]">NSN10</span> for 10% Off
      </div>

      <div className="nsn-container flex h-16 items-center justify-between gap-4">
        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 -ml-2 text-ink hover:text-clay transition"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Brand Wordmark */}
        <Link
          href="/"
          className="font-serif text-3xl font-semibold tracking-[0.22em] text-ink hover:text-clay transition"
        >
          NSN
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs uppercase tracking-[0.14em] transition ${
                  active
                    ? "text-clay font-semibold"
                    : "text-ink/80 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Icons */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="p-1.5 text-ink/80 hover:text-clay transition"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </button>

          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-clay/10 px-3 py-1 text-xs font-medium text-clay hover:bg-clay hover:text-white transition"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          <Link
            href={user ? "/account?tab=wishlist" : "/login"}
            className="relative p-1.5 text-ink/80 hover:text-clay transition"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlistIds.size > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-clay text-[10px] font-semibold text-white">
                {wishlistIds.size}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/account" : "/login"}
            className="p-1.5 text-ink/80 hover:text-clay transition"
            aria-label={user ? "Account" : "Sign in"}
          >
            <UserIcon className="h-5 w-5" />
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-1.5 rounded-full border border-sandBorder bg-white px-3 py-1.5 text-xs font-medium text-ink hover:border-ink transition"
            aria-label="Open Bag"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-ivory">
              {cart?.item_count ?? 0}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-sandBorder bg-white/95 py-3">
          <form onSubmit={handleSearch} className="nsn-container flex items-center gap-3">
            <Search className="h-4 w-4 text-taupe" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search linen co-ords, handmade purses, cable-knit sweaters..."
              className="flex-1 bg-transparent text-sm text-ink placeholder:text-taupe focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-full bg-ink px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-clay transition"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Nav */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-sandBorder bg-ivory px-6 py-5 space-y-3">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 text-sm uppercase tracking-[0.14em] text-ink hover:text-clay"
            >
              {item.label}
            </Link>
          ))}
          {user?.role === "admin" && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 text-sm font-semibold uppercase tracking-[0.14em] text-clay"
            >
              Admin Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
