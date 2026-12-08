"""Idempotent seed script for NSN (Women's Wear, Handmade Purses & Sweaters — PKR)."""
import asyncio
from decimal import Decimal
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import AsyncSessionLocal
from app.core.security import hash_password
from app.models.catalog import Category, Product, ProductImage, ProductVariant
from app.models.order import PromoCode
from app.models.user import User


CATEGORIES = [
    {
        "name": "Women's Wear",
        "slug": "womens-wear",
        "description": "Contemporary silhouettes, breathable linens, and effortless everyday elegance tailored for modern wardrobes.",
        "image_url": "/images/womens-wear.png",
        "sort_order": 1,
    },
    {
        "name": "Handmade Purses",
        "slug": "handmade-purses",
        "description": "One-of-a-kind artisan purses crafted by hand with woven macrame, pearls, and buttery textured trims.",
        "image_url": "/images/handmade-purse.png",
        "sort_order": 2,
    },
    {
        "name": "Sweaters & Knitwear",
        "slug": "sweaters",
        "description": "Hand-finished cable knits, soft merino blends, and cozy statement cardigans for crisp evenings.",
        "image_url": "/images/knit-sweater.png",
        "sort_order": 3,
    },
]

PRODUCTS = [
    {
        "category_slug": "womens-wear",
        "name": "Noor Tailored Linen Co-Ord Set",
        "slug": "noor-tailored-linen-co-ord-set",
        "description": "A relaxed-fit longline linen tunic paired with high-waisted wide-leg trousers. Breathable, softly structured, and effortlessly refined for day-to-evening dressing.",
        "base_price": Decimal("6850.00"),
        "compare_at_price": Decimal("7900.00"),
        "material": "100% Pure European Flax Linen",
        "care_instructions": "Gentle cold machine wash or hand wash. Line dry in shade and steam on medium heat.",
        "is_handmade": False,
        "is_featured": True,
        "images": ["/images/womens-wear.png", "/images/hero-editorial.png"],
        "variants": [
            {"sku": "NSN-WW-NOOR-S-SND", "size": "S", "color_name": "Warm Sand", "color_hex": "#D7C7B2", "stock_qty": 12},
            {"sku": "NSN-WW-NOOR-M-SND", "size": "M", "color_name": "Warm Sand", "color_hex": "#D7C7B2", "stock_qty": 18},
            {"sku": "NSN-WW-NOOR-L-SND", "size": "L", "color_name": "Warm Sand", "color_hex": "#D7C7B2", "stock_qty": 10},
            {"sku": "NSN-WW-NOOR-S-SAG", "size": "S", "color_name": "Olive Sage", "color_hex": "#7D8471", "stock_qty": 8},
            {"sku": "NSN-WW-NOOR-M-SAG", "size": "M", "color_name": "Olive Sage", "color_hex": "#7D8471", "stock_qty": 14},
        ],
    },
    {
        "category_slug": "womens-wear",
        "name": "Zoya Pleated Midi Dress",
        "slug": "zoya-pleated-midi-dress",
        "description": "Fluid draped midi silhouette with subtle waist gathering, mother-of-pearl cuff buttons, and an airy drape designed for effortless movement.",
        "base_price": Decimal("5950.00"),
        "compare_at_price": None,
        "material": "Cotton-Silk Blend (70% Cotton, 30% Silk)",
        "care_instructions": "Dry clean recommended or gentle cold hand wash.",
        "is_handmade": False,
        "is_featured": True,
        "images": ["/images/womens-wear.png"],
        "variants": [
            {"sku": "NSN-WW-ZOYA-XS-IVR", "size": "XS", "color_name": "Ivory Cream", "color_hex": "#F4EFE6", "stock_qty": 6},
            {"sku": "NSN-WW-ZOYA-S-IVR", "size": "S", "color_name": "Ivory Cream", "color_hex": "#F4EFE6", "stock_qty": 15},
            {"sku": "NSN-WW-ZOYA-M-IVR", "size": "M", "color_name": "Ivory Cream", "color_hex": "#F4EFE6", "stock_qty": 11},
            {"sku": "NSN-WW-ZOYA-M-ESP", "size": "M", "color_name": "Espresso", "color_hex": "#3B2F2F", "stock_qty": 9},
            {"sku": "NSN-WW-ZOYA-L-ESP", "size": "L", "color_name": "Espresso", "color_hex": "#3B2F2F", "stock_qty": 4},
        ],
    },
    {
        "category_slug": "womens-wear",
        "name": "Ayla Embroidered Cotton Kurta",
        "slug": "ayla-embroidered-cotton-kurta",
        "description": "Minimalist tone-on-tone artisanal threadwork across the neckline and sleeves on crisp breathable cambric cotton.",
        "base_price": Decimal("4450.00"),
        "compare_at_price": Decimal("5200.00"),
        "material": "100% Combed Cambric Cotton",
        "care_instructions": "Cold wash inside out with mild detergent.",
        "is_handmade": True,
        "is_featured": False,
        "images": ["/images/womens-wear.png"],
        "variants": [
            {"sku": "NSN-WW-AYLA-S-ROS", "size": "S", "color_name": "Dusty Rose", "color_hex": "#C89D9C", "stock_qty": 9},
            {"sku": "NSN-WW-AYLA-M-ROS", "size": "M", "color_name": "Dusty Rose", "color_hex": "#C89D9C", "stock_qty": 14},
            {"sku": "NSN-WW-AYLA-L-ROS", "size": "L", "color_name": "Dusty Rose", "color_hex": "#C89D9C", "stock_qty": 7},
        ],
    },
    {
        "category_slug": "handmade-purses",
        "name": "Meher Handwoven Macrame & Pearl Purse",
        "slug": "meher-handwoven-macrame-pearl-purse",
        "description": "Painstakingly knotted by hand over 14 hours using organic braided cotton cord, finished with hand-sewn freshwater-style pearls and a linen drawstring pouch.",
        "base_price": Decimal("4250.00"),
        "compare_at_price": Decimal("4950.00"),
        "material": "Organic Braided Cotton Cord, Linen Lining & Pearl Accents",
        "care_instructions": "Spot clean gently with a damp cloth. Store in included dust bag.",
        "is_handmade": True,
        "is_featured": True,
        "images": ["/images/handmade-purse.png", "/images/hero-editorial.png"],
        "variants": [
            {"sku": "NSN-HP-MEHR-OS-IVR", "size": "One Size", "color_name": "Natural Ivory", "color_hex": "#EFE9DC", "stock_qty": 10},
            {"sku": "NSN-HP-MEHR-OS-CRM", "size": "One Size", "color_name": "Caramel Tan", "color_hex": "#A9744F", "stock_qty": 7},
            {"sku": "NSN-HP-MEHR-OS-CHR", "size": "One Size", "color_name": "Charcoal Onyx", "color_hex": "#2B2B2B", "stock_qty": 3},
        ],
    },
    {
        "category_slug": "handmade-purses",
        "name": "Sana Crochet Crossbody Tote",
        "slug": "sana-crochet-crossbody-tote",
        "description": "Structured hand-crocheted daily tote with reinforced vegan-leather handles, magnetic snap closure, and spacious interior pocket for phone and essentials.",
        "base_price": Decimal("3800.00"),
        "compare_at_price": None,
        "material": "Mercerized Cotton Yarn & Textured Vegan Leather Trim",
        "care_instructions": "Spot clean only. Keep away from sharp edges.",
        "is_handmade": True,
        "is_featured": True,
        "images": ["/images/handmade-purse.png"],
        "variants": [
            {"sku": "NSN-HP-SANA-OS-OAT", "size": "One Size", "color_name": "Oatmeal", "color_hex": "#D8CBB8", "stock_qty": 15},
            {"sku": "NSN-HP-SANA-OS-TER", "size": "One Size", "color_name": "Terracotta", "color_hex": "#B5634A", "stock_qty": 8},
        ],
    },
    {
        "category_slug": "handmade-purses",
        "name": "Laila Beaded Evening Clutch",
        "slug": "laila-beaded-evening-clutch",
        "description": "Statement hand-beaded satin clutch with a detachable brass chain strap, crafted for festive soirées and modern formal looks.",
        "base_price": Decimal("4900.00"),
        "compare_at_price": Decimal("5600.00"),
        "material": "Raw Silk Satin, Glass Seed Beads & Brushed Brass Chain",
        "care_instructions": "Store flat in tissue paper inside dust bag.",
        "is_handmade": True,
        "is_featured": False,
        "images": ["/images/handmade-purse.png"],
        "variants": [
            {"sku": "NSN-HP-LAIL-OS-GLD", "size": "One Size", "color_name": "Champagne Gold", "color_hex": "#D4B483", "stock_qty": 6},
            {"sku": "NSN-HP-LAIL-OS-EMR", "size": "One Size", "color_name": "Deep Emerald", "color_hex": "#1D4D3E", "stock_qty": 4},
        ],
    },
    {
        "category_slug": "sweaters",
        "name": "Hira Hand-Knitted Cable Cardigan",
        "slug": "hira-hand-knitted-cable-cardigan",
        "description": "Chunky heritage cable-knit cardigan finished by hand with horn-style buttons and softly dropped shoulders for an effortlessly cozy modern drape.",
        "base_price": Decimal("6400.00"),
        "compare_at_price": Decimal("7200.00"),
        "material": "75% Merino Wool, 25% Soft Organic Cotton",
        "care_instructions": "Hand wash cold with wool detergent. Lay flat on a towel to dry.",
        "is_handmade": True,
        "is_featured": True,
        "images": ["/images/knit-sweater.png", "/images/hero-editorial.png"],
        "variants": [
            {"sku": "NSN-SW-HIRA-S-OAT", "size": "S", "color_name": "Oatmeal Cream", "color_hex": "#E7DEC8", "stock_qty": 11},
            {"sku": "NSN-SW-HIRA-M-OAT", "size": "M", "color_name": "Oatmeal Cream", "color_hex": "#E7DEC8", "stock_qty": 14},
            {"sku": "NSN-SW-HIRA-L-OAT", "size": "L", "color_name": "Oatmeal Cream", "color_hex": "#E7DEC8", "stock_qty": 8},
            {"sku": "NSN-SW-HIRA-S-RSW", "size": "S", "color_name": "Rosewood", "color_hex": "#9E5A5E", "stock_qty": 5},
            {"sku": "NSN-SW-HIRA-M-RSW", "size": "M", "color_name": "Rosewood", "color_hex": "#9E5A5E", "stock_qty": 9},
        ],
    },
    {
        "category_slug": "sweaters",
        "name": "Mina Ribbed Turtleneck Pullover",
        "slug": "mina-ribbed-turtleneck-pullover",
        "description": "Feather-soft fine-gauge ribbed knit sweater with a fold-over collar and elongated cuffs. Ideal for solo wear or effortless winter layering.",
        "base_price": Decimal("5200.00"),
        "compare_at_price": None,
        "material": "60% Viscose, 25% Wool, 15% Nylon",
        "care_instructions": "Cold delicate wash in mesh bag. Dry flat.",
        "is_handmade": False,
        "is_featured": True,
        "images": ["/images/knit-sweater.png"],
        "variants": [
            {"sku": "NSN-SW-MINA-S-CHR", "size": "S", "color_name": "Charcoal", "color_hex": "#333336", "stock_qty": 10},
            {"sku": "NSN-SW-MINA-M-CHR", "size": "M", "color_name": "Charcoal", "color_hex": "#333336", "stock_qty": 16},
            {"sku": "NSN-SW-MINA-L-CHR", "size": "L", "color_name": "Charcoal", "color_hex": "#333336", "stock_qty": 9},
            {"sku": "NSN-SW-MINA-M-CML", "size": "M", "color_name": "Warm Camel", "color_hex": "#B78B5B", "stock_qty": 12},
        ],
    },
    {
        "category_slug": "sweaters",
        "name": "Tara Artisan Cropped Knit Vest",
        "slug": "tara-artisan-cropped-knit-vest",
        "description": "Hand-loomed textured knit vest designed to layer over crisp shirts or midi dresses for a modern editorial silhouette.",
        "base_price": Decimal("3950.00"),
        "compare_at_price": Decimal("4500.00"),
        "material": "80% Combed Cotton, 20% Soft Wool",
        "care_instructions": "Hand wash cold. Reshape and dry flat.",
        "is_handmade": True,
        "is_featured": False,
        "images": ["/images/knit-sweater.png"],
        "variants": [
            {"sku": "NSN-SW-TARA-S-CRM", "size": "S", "color_name": "Alabaster", "color_hex": "#F1ECE1", "stock_qty": 8},
            {"sku": "NSN-SW-TARA-M-CRM", "size": "M", "color_name": "Alabaster", "color_hex": "#F1ECE1", "stock_qty": 12},
            {"sku": "NSN-SW-TARA-L-CRM", "size": "L", "color_name": "Alabaster", "color_hex": "#F1ECE1", "stock_qty": 3},
        ],
    },
]

PROMO_CODES = [
    {
        "code": "NSN10",
        "description": "10% off on orders above PKR 3,000",
        "discount_type": "percent",
        "discount_value": Decimal("10.00"),
        "min_order_amount": Decimal("3000.00"),
        "max_discount_amount": Decimal("2500.00"),
        "usage_limit": 500,
    },
    {
        "code": "WELCOME500",
        "description": "Flat PKR 500 off your first NSN order above PKR 4,000",
        "discount_type": "fixed",
        "discount_value": Decimal("500.00"),
        "min_order_amount": Decimal("4000.00"),
        "max_discount_amount": None,
        "usage_limit": 200,
    },
]


async def seed_database(db: AsyncSession) -> None:
    # 1. Admin & Demo Customer accounts
    admin_res = await db.execute(select(User).where(User.email == "admin@nsn.pk"))
    if not admin_res.scalar_one_or_none():
        db.add(
            User(
                email="admin@nsn.pk",
                password_hash=hash_password("Admin@123"),
                full_name="NSN Studio Admin",
                phone="+92 300 1234567",
                role="admin",
            )
        )

    customer_res = await db.execute(select(User).where(User.email == "ayesha@example.com"))
    if not customer_res.scalar_one_or_none():
        db.add(
            User(
                email="ayesha@example.com",
                password_hash=hash_password("Customer@123"),
                full_name="Ayesha Khan",
                phone="+92 321 9876543",
                role="customer",
            )
        )
    await db.flush()

    # 2. Categories
    category_map: dict[str, Category] = {}
    for cat_data in CATEGORIES:
        existing = (
            await db.execute(select(Category).where(Category.slug == cat_data["slug"]))
        ).scalar_one_or_none()
        if existing:
            category_map[cat_data["slug"]] = existing
        else:
            cat = Category(**cat_data)
            db.add(cat)
            await db.flush()
            category_map[cat.slug] = cat

    # 3. Products, Variants & Images
    for prod_data in PRODUCTS:
        existing = (
            await db.execute(select(Product).where(Product.slug == prod_data["slug"]))
        ).scalar_one_or_none()
        if existing:
            continue

        cat = category_map[prod_data["category_slug"]]
        product = Product(
            category_id=cat.id,
            name=prod_data["name"],
            slug=prod_data["slug"],
            description=prod_data["description"],
            base_price=prod_data["base_price"],
            compare_at_price=prod_data["compare_at_price"],
            material=prod_data["material"],
            care_instructions=prod_data["care_instructions"],
            is_handmade=prod_data["is_handmade"],
            is_featured=prod_data["is_featured"],
            is_active=True,
        )
        db.add(product)
        await db.flush()

        for v in prod_data["variants"]:
            db.add(ProductVariant(product_id=product.id, **v))

        for idx, img_url in enumerate(prod_data["images"]):
            db.add(
                ProductImage(
                    product_id=product.id,
                    url=img_url,
                    alt_text=product.name,
                    is_primary=(idx == 0),
                    sort_order=idx,
                )
            )

    # 4. Promo codes
    for promo_data in PROMO_CODES:
        existing = (
            await db.execute(select(PromoCode).where(PromoCode.code == promo_data["code"]))
        ).scalar_one_or_none()
        if not existing:
            db.add(PromoCode(**promo_data))

    await db.commit()


async def main() -> None:
    async with AsyncSessionLocal() as db:
        await seed_database(db)
    print("NSN seed data applied successfully.")


if __name__ == "__main__":
    asyncio.run(main())
