import re
from app.models.catalog import Product
from app.schemas.catalog import ProductDetailOut, ProductImageOut, ProductSummaryOut, VariantOut


def slugify(text: str) -> str:
    value = text.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "item"


def build_product_summary(product: Product) -> ProductSummaryOut:
    images = sorted(product.images, key=lambda img: (not img.is_primary, img.sort_order))
    primary_image = images[0].url if images else None
    hover_image = images[1].url if len(images) > 1 else primary_image

    active_variants = [v for v in product.variants if v.is_active]
    seen_colors: dict[str, str] = {}
    sizes: list[str] = []
    for v in active_variants:
        if v.color_name not in seen_colors:
            seen_colors[v.color_name] = v.color_hex
        if v.size not in sizes:
            sizes.append(v.size)

    reviews = product.reviews or []
    review_count = len(reviews)
    avg_rating = round(sum(r.rating for r in reviews) / review_count, 2) if review_count else 0.0

    return ProductSummaryOut(
        id=product.id,
        category_id=product.category_id,
        category_name=product.category.name if product.category else "",
        category_slug=product.category.slug if product.category else "",
        name=product.name,
        slug=product.slug,
        base_price=product.base_price,
        compare_at_price=product.compare_at_price,
        is_handmade=product.is_handmade,
        is_featured=product.is_featured,
        is_active=product.is_active,
        primary_image=primary_image,
        hover_image=hover_image,
        available_colors=[{"name": name, "hex": hx} for name, hx in seen_colors.items()],
        available_sizes=sizes,
        total_stock=sum(v.stock_qty for v in active_variants),
        avg_rating=avg_rating,
        review_count=review_count,
        created_at=product.created_at,
    )


def build_product_detail(product: Product) -> ProductDetailOut:
    summary = build_product_summary(product)
    images = sorted(product.images, key=lambda img: (not img.is_primary, img.sort_order))
    return ProductDetailOut(
        **summary.model_dump(),
        description=product.description,
        material=product.material,
        care_instructions=product.care_instructions,
        variants=[VariantOut.model_validate(v) for v in product.variants],
        images=[ProductImageOut.model_validate(img) for img in images],
    )
