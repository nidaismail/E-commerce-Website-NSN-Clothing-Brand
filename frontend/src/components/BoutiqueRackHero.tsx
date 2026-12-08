"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { formatPKR, resolveMediaUrl } from "@/lib/api";
import type { ProductSummary } from "@/lib/types";

export interface RackItem {
  id: string;
  name: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  price: number;
  image: string;
  isHandmade: boolean;
  isPurse?: boolean;
}

const DEFAULT_RACK_ITEMS: RackItem[] = [
  {
    id: "rack-noor",
    name: "Noor Tailored Linen Midi Dress",
    slug: "noor-tailored-linen-co-ord-set",
    categorySlug: "womens-wear",
    categoryName: "Women's Wear",
    price: 6850,
    image: "/images/rack-dress-terracotta.png",
    isHandmade: false,
  },
  {
    id: "rack-hira",
    name: "Hira Hand-Knitted Cable Sweater",
    slug: "hira-hand-knitted-cable-cardigan",
    categorySlug: "sweaters",
    categoryName: "Sweaters & Knitwear",
    price: 6400,
    image: "/images/rack-sweater-oatmeal.png",
    isHandmade: true,
  },
  {
    id: "rack-zoya",
    name: "Zoya Belted Silk-Linen Dress",
    slug: "zoya-pleated-midi-dress",
    categorySlug: "womens-wear",
    categoryName: "Women's Wear",
    price: 5950,
    image: "/images/rack-dress-sage.png",
    isHandmade: false,
  },
  {
    id: "rack-meher",
    name: "Meher Handwoven Macrame Purse",
    slug: "meher-handwoven-macrame-pearl-purse",
    categorySlug: "handmade-purses",
    categoryName: "Handmade Purses",
    price: 4250,
    image: "/images/rack-purse-woven.png",
    isHandmade: true,
    isPurse: true,
  },
  {
    id: "rack-ayla",
    name: "Ayla Midnight Belted Kurta Dress",
    slug: "ayla-embroidered-cotton-kurta",
    categorySlug: "womens-wear",
    categoryName: "Women's Wear",
    price: 4450,
    image: "/images/rack-dress-navy.png",
    isHandmade: true,
  },
  {
    id: "rack-tara",
    name: "Tara Rosewood Cable Sweater",
    slug: "tara-artisan-cropped-knit-vest",
    categorySlug: "sweaters",
    categoryName: "Sweaters & Knitwear",
    price: 3950,
    image: "/images/rack-sweater-rosewood.png",
    isHandmade: true,
  },
  {
    id: "rack-mina",
    name: "Mina Charcoal Knit Pullover",
    slug: "mina-ribbed-turtleneck-pullover",
    categorySlug: "sweaters",
    categoryName: "Sweaters & Knitwear",
    price: 5200,
    image: "/images/rack-sweater-charcoal.png",
    isHandmade: false,
  },
];

const RACK_IMAGE_BY_SLUG: Record<string, { image: string; isPurse?: boolean }> = {
  "noor-tailored-linen-co-ord-set": { image: "/images/rack-dress-terracotta.png" },
  "zoya-pleated-midi-dress": { image: "/images/rack-dress-sage.png" },
  "ayla-embroidered-cotton-kurta": { image: "/images/rack-dress-navy.png" },
  "hira-hand-knitted-cable-cardigan": { image: "/images/rack-sweater-oatmeal.png" },
  "tara-artisan-cropped-knit-vest": { image: "/images/rack-sweater-rosewood.png" },
  "mina-ribbed-turtleneck-pullover": { image: "/images/rack-sweater-charcoal.png" },
  "meher-handwoven-macrame-pearl-purse": { image: "/images/rack-purse-woven.png", isPurse: true },
  "sana-crochet-crossbody-tote": { image: "/images/rack-purse-woven.png", isPurse: true },
  "laila-beaded-evening-clutch": { image: "/images/rack-purse-woven.png", isPurse: true },
};

const DOCK_CATEGORIES = [
  { slug: "all", label: "All Pieces" },
  { slug: "womens-wear", label: "Women's Wear" },
  { slug: "handmade-purses", label: "Handmade Purses" },
  { slug: "sweaters", label: "Sweaters" },
];

function getCircularOffset(index: number, active: number, length: number): number {
  let diff = index - active;
  const half = Math.floor(length / 2);
  if (diff > half) diff -= length;
  if (diff < -half) diff += length;
  return diff;
}

export function BoutiqueRackHero({ products }: { products: ProductSummary[] }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeIndex, setActiveIndex] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const allItems = useMemo<RackItem[]>(() => {
    if (!products || products.length === 0) return DEFAULT_RACK_ITEMS;
    return products.map((p) => {
      const override = RACK_IMAGE_BY_SLUG[p.slug];
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        categorySlug: p.category_slug,
        categoryName: p.category_name,
        price: Number(p.base_price),
        image: override ? override.image : resolveMediaUrl(p.primary_image),
        isHandmade: p.is_handmade,
        isPurse: override?.isPurse ?? p.category_slug === "handmade-purses",
      };
    });
  }, [products]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "all") return allItems;
    const subset = allItems.filter((item) => item.categorySlug === selectedCategory);
    return subset.length > 0 ? subset : allItems;
  }, [allItems, selectedCategory]);

  const displayItems = useMemo(() => {
    if (filteredItems.length >= 5) return filteredItems;
    const expanded: RackItem[] = [];
    let cycle = 0;
    while (expanded.length < 5 && filteredItems.length > 0) {
      for (const item of filteredItems) {
        expanded.push({ ...item, id: `${item.id}-slot-${cycle}` });
        if (expanded.length >= 7) break;
      }
      cycle += 1;
    }
    return expanded;
  }, [filteredItems]);

  useEffect(() => {
    setActiveIndex(0);
  }, [selectedCategory]);

  const stepNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % displayItems.length);
  }, [displayItems.length]);

  const stepPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + displayItems.length) % displayItems.length);
  }, [displayItems.length]);

  useEffect(() => {
    if (!autoPlay || isHovered || displayItems.length <= 1) return;
    const timer = setInterval(stepNext, 3400);
    return () => clearInterval(timer);
  }, [autoPlay, isHovered, stepNext, displayItems.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") stepNext();
      if (e.key === "ArrowLeft") stepPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepNext, stepPrev]);

  const activeItem = displayItems[activeIndex] || displayItems[0];

  return (
    <section
      className="relative overflow-hidden select-none border-b border-sandBorder"
      style={{
        background:
          "linear-gradient(180deg, #F6F5F2 0%, #EFECE7 48%, #E7E4DE 100%)",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(delta) > 40) {
          if (delta < 0) stepNext();
          else stepPrev();
        }
        touchStartX.current = null;
      }}
    >
      {/* Subtle Architectural Gallery Light */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 65% at 50% 35%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 70%)",
        }}
      />

      {/* Minimalist Studio Header Above the Garment Rail */}
      <div className="relative z-20 pt-9 pb-7 text-center px-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-clay">
          Atelier Showroom · PKR
        </p>
        <h1 className="mt-1.5 font-serif text-4xl sm:text-5xl md:text-6xl font-semibold tracking-[0.28em] text-ink">
          NSN
        </h1>
        <p className="mt-1.5 text-[11px] uppercase tracking-[0.24em] text-taupe">
          Women&apos;s Wear &nbsp;·&nbsp; Handmade Purses &nbsp;·&nbsp; Sweaters
        </p>
      </div>

      {/* 3D Interactive Garment Rail Stage */}
      <div className="relative mx-auto w-full h-[430px] sm:h-[470px] md:h-[500px]">
        {/* Realistic Cylindrical Brushed Gunmetal Garment Rail Rod */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[24px] z-10 h-[8px]"
          style={{
            background:
              "linear-gradient(180deg, #6E6A66 0%, #9E9A95 22%, #2C2927 58%, #161413 85%, #4A4642 100%)",
            boxShadow:
              "0 4px 10px rgba(0, 0, 0, 0.22), 0 12px 24px rgba(28, 25, 23, 0.10)",
          }}
        />
        {/* Soft cast shadow of the rail on the plaster wall behind it */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[44px] z-0 h-[10px] blur-[4px] opacity-25"
          style={{
            background:
              "linear-gradient(180deg, rgba(28,25,23,0.45) 0%, rgba(28,25,23,0) 100%)",
          }}
        />

        {/* Prev / Next Controls */}
        <button
          type="button"
          onClick={stepPrev}
          aria-label="Previous garment"
          className="absolute left-3 sm:left-8 top-1/2 -translate-y-1/2 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white/90 text-ink shadow-md backdrop-blur hover:bg-ink hover:text-ivory transition"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={stepNext}
          aria-label="Next garment"
          className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white/90 text-ink shadow-md backdrop-blur hover:bg-ink hover:text-ivory transition"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* 3D Perspective Rack Track — ALL items pinned at top: 18px with transform-origin: 50% 10px
            so EVERY hook stays physically locked onto the brushed cylindrical rail! */}
        <div
          className="relative h-full w-full flex items-start justify-center"
          style={{ perspective: "1500px" }}
        >
          {displayItems.map((item, idx) => {
            const offset = getCircularOffset(idx, activeIndex, displayItems.length);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const visible = absOffset <= 3;

            let translateX = 0;
            let translateZ = 0;
            let rotateY = 0;
            let scale = 1;
            let opacity = 1;

            if (offset === 0) {
              translateX = 0;
              translateZ = 40;
              rotateY = 0;
              scale = 1.03;
              opacity = 1;
            } else if (absOffset === 1) {
              translateX = offset * 245;
              translateZ = -20;
              rotateY = offset * -28;
              scale = 0.87;
              opacity = 0.96;
            } else if (absOffset === 2) {
              translateX = offset * 228;
              translateZ = -65;
              rotateY = offset * -19;
              scale = 0.78;
              opacity = 0.9;
            } else if (absOffset === 3) {
              translateX = offset * 212;
              translateZ = -110;
              rotateY = offset * -15;
              scale = 0.68;
              opacity = 0.76;
            } else {
              translateX = offset > 0 ? 800 : -800;
              translateZ = -160;
              rotateY = offset > 0 ? -42 : 42;
              scale = 0.58;
              opacity = 0;
            }

            const zIndex = 25 - absOffset * 5;

            return (
              <div
                key={item.id}
                onClick={() => {
                  if (!isCenter) setActiveIndex(idx);
                }}
                style={{
                  transform: `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  transformOrigin: "50% 10px",
                  opacity: visible ? opacity : 0,
                  zIndex,
                  pointerEvents: visible ? "auto" : "none",
                }}
                className={`absolute top-[18px] w-[250px] sm:w-[275px] md:w-[295px] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isCenter ? "cursor-default" : "cursor-pointer hover:brightness-[1.03]"
                }`}
              >
                <div className="relative mx-auto flex flex-col items-center">
                  {/* Realistic Brushed-Chrome Hook Ring Wrapping Directly Around the Cylindrical Rail */}
                  <svg
                    viewBox="0 0 40 42"
                    fill="none"
                    className="relative z-20 h-[36px] w-[36px] -mb-[10px]"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id={`steel-${item.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#D4D1CC" />
                        <stop offset="45%" stopColor="#8F8B86" />
                        <stop offset="100%" stopColor="#3B3835" />
                      </linearGradient>
                    </defs>
                    {/* Top hook arch curving realistically over the 8px rod at y=6..14 */}
                    <path
                      d="M20 39V22C20 19 20 17.5 22.4 16.2C25.2 14.7 27 12.6 27 9.6C27 6.1 24 3.5 20.4 3.5C17 3.5 14.5 5.8 14.2 8.8"
                      stroke={`url(#steel-${item.id})`}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    {/* Small metallic ferrule collar seating into the wooden hanger */}
                    {!item.isPurse && (
                      <rect
                        x="17.5"
                        y="35"
                        width="5"
                        height="5"
                        rx="1.5"
                        fill="#6E6A66"
                      />
                    )}
                  </svg>

                  {/* Smooth Studio Garment Silhouette */}
                  <div className="relative w-full aspect-[4/5]">
                    <img
                      src={item.image}
                      alt={item.name}
                      draggable={false}
                      style={{
                        filter: isCenter
                          ? "drop-shadow(12px 24px 18px rgba(28, 25, 23, 0.22))"
                          : `drop-shadow(${offset > 0 ? 10 : -10}px 18px 14px rgba(28, 25, 23, 0.16))`,
                      }}
                      className="h-full w-full object-contain object-top"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Center Garment Spotlight Details */}
      {activeItem && (
        <div className="relative z-20 -mt-3 pb-6 text-center px-4">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
            <span>{activeItem.categoryName}</span>
            {activeItem.isHandmade && (
              <>
                <span className="text-sandBorder">·</span>
                <span>Artisan Handmade</span>
              </>
            )}
          </div>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-ink">
            {activeItem.name}
          </h2>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3.5">
            <span className="text-base font-semibold text-ink">
              {formatPKR(activeItem.price)}
            </span>
            <Link
              href={`/products/${activeItem.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-clay transition shadow-sm"
            >
              Shop This Piece <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Floating Bottom Category Pill Dock */}
      <div className="relative z-20 pb-9 flex justify-center px-4">
        <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-black/10 bg-white/95 p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.08)] backdrop-blur-md">
          {DOCK_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-full px-4 sm:px-5 py-2 text-xs font-medium tracking-wide transition-all ${
                  active
                    ? "bg-ink text-ivory shadow-sm"
                    : "text-ink/75 hover:bg-stoneSoft hover:text-ink"
                }`}
              >
                {cat.label}
              </button>
            );
          })}

          <div className="mx-1 h-4 w-px bg-sandBorder hidden sm:block" />

          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            title={autoPlay ? "Pause rack rotation" : "Auto-rotate rack"}
            aria-label={autoPlay ? "Pause rack rotation" : "Auto-rotate rack"}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink/70 hover:bg-stoneSoft hover:text-ink transition"
          >
            {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </section>
  );
}
