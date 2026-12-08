import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-sandBorder bg-stoneSoft/70 text-ink">
      <div className="nsn-container py-14 grid grid-cols-1 gap-10 md:grid-cols-4">
        <div className="md:col-span-2 space-y-4">
          <Link href="/" className="font-serif text-3xl font-semibold tracking-[0.22em]">
            NSN
          </Link>
          <p className="max-w-md text-sm leading-relaxed text-taupe">
            Modern women&apos;s wear, artisan handmade purses, and cozy hand-finished
            sweaters designed for effortless elegance. Thoughtfully crafted in small
            batches and delivered nationwide in PKR.
          </p>
          <p className="text-xs uppercase tracking-[0.14em] text-clay font-medium">
            Cash on Delivery Available Across Pakistan
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
            Collections
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-taupe">
            <li>
              <Link href="/shop?category=womens-wear" className="hover:text-clay transition">
                Women&apos;s Wear
              </Link>
            </li>
            <li>
              <Link href="/shop?category=handmade-purses" className="hover:text-clay transition">
                Handmade Purses
              </Link>
            </li>
            <li>
              <Link href="/shop?category=sweaters" className="hover:text-clay transition">
                Sweaters &amp; Knitwear
              </Link>
            </li>
            <li>
              <Link href="/shop?handmade=true" className="hover:text-clay transition">
                Artisan Handmade Edit
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
            Customer Care
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-taupe">
            <li>
              <Link href="/track-order" className="hover:text-clay transition">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-clay transition">
                My Account &amp; Orders
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-clay transition">
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-clay transition">
                NSN Studio Admin
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sandBorder/80 py-5">
        <div className="nsn-container flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-taupe">
          <p>© {new Date().getFullYear()} NSN Studio. All rights reserved.</p>
          <p>Currency: PKR · Free shipping on orders over PKR 5,000</p>
        </div>
      </div>
    </footer>
  );
}
