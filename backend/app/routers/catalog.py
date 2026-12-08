import math
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.models.catalog import Category, Product, ProductVariant
from app.schemas.catalog import (
    CategoryOut,
    PaginatedProductsOut,
    ProductDetailOut,
)
from app.services.catalog_service import build_product_detail, build_product_summary

router = APIRouter(tags=["Catalog"])


@router.get("/categories", response_model=list[CategoryOut])
async def list_categories(
    include_inactive: bool = False,
    db: AsyncSession = Depends(get_db),
) -> list[CategoryOut]:
    query = select(Category).order_by(Category.sort_order.asc(), Category.name.asc())
    if not include_inactive:
        query = query.where(Category.is_active.is_(True))
    categories = (await db.execute(query)).scalars().all()

    counts_result = await db.execute(
        select(Product.category_id, func.count(Product.id))
        .where(Product.is_active.is_(True))
        .group_by(Product.category_id)
    )
    counts_map = dict(counts_result.all())

    return [
        CategoryOut(
            id=c.id,
            name=c.name,
            slug=c.slug,
            description=c.description,
            image_url=c.image_url,
            parent_id=c.parent_id,
            sort_order=c.sort_order,
            is_active=c.is_active,
            product_count=counts_map.get(c.id, 0),
        )
        for c in categories
    ]


@router.get("/products", response_model=PaginatedProductsOut)
async def list_products(
    category: str | None = None,
    q: str | None = None,
    size: str | None = None,
    color: str | None = None,
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    handmade: bool | None = None,
    featured: bool | None = None,
    in_stock: bool | None = None,
    sort: str = Query(default="newest", pattern="^(newest|price_asc|price_desc|featured)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=60),
    db: AsyncSession = Depends(get_db),
) -> PaginatedProductsOut:
    query = (
        select(Product)
        .where(Product.is_active.is_(True))
        .options(
            selectinload(Product.category),
            selectinload(Product.variants),
            selectinload(Product.images),
            selectinload(Product.reviews),
        )
    )

    if category:
        cat_result = await db.execute(select(Category).where(Category.slug == category))
        cat = cat_result.scalar_one_or_none()
        if not cat:
            return PaginatedProductsOut(items=[], total=0, page=page, page_size=page_size, pages=0)
        child_ids = (
            await db.execute(select(Category.id).where(Category.parent_id == cat.id))
        ).scalars().all()
        query = query.where(Product.category_id.in_([cat.id, *child_ids]))

    if q:
        pattern = f"%{q.strip()}%"
        query = query.where(
            or_(
                Product.name.ilike(pattern),
                Product.description.ilike(pattern),
                Product.material.ilike(pattern),
            )
        )

    if min_price is not None:
        query = query.where(Product.base_price >= min_price)
    if max_price is not None:
        query = query.where(Product.base_price <= max_price)
    if handmade is not None:
        query = query.where(Product.is_handmade.is_(handmade))
    if featured is not None:
        query = query.where(Product.is_featured.is_(featured))

    if size or color or in_stock:
        variant_filters = [ProductVariant.is_active.is_(True)]
        if size:
            variant_filters.append(func.lower(ProductVariant.size) == size.strip().lower())
        if color:
            variant_filters.append(ProductVariant.color_name.ilike(f"%{color.strip()}%"))
        if in_stock:
            variant_filters.append(ProductVariant.stock_qty > 0)
        query = query.where(Product.variants.any(*variant_filters))

    if sort == "price_asc":
        query = query.order_by(Product.base_price.asc(), Product.created_at.desc())
    elif sort == "price_desc":
        query = query.order_by(Product.base_price.desc(), Product.created_at.desc())
    elif sort == "featured":
        query = query.order_by(Product.is_featured.desc(), Product.created_at.desc())
    else:
        query = query.order_by(Product.created_at.desc())

    all_products = (await db.execute(query)).scalars().unique().all()
    total = len(all_products)
    pages = math.ceil(total / page_size) if total else 0
    start = (page - 1) * page_size
    sliced = all_products[start : start + page_size]

    return PaginatedProductsOut(
        items=[build_product_summary(p) for p in sliced],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/products/{slug}", response_model=ProductDetailOut)
async def get_product_by_slug(
    slug: str,
    db: AsyncSession = Depends(get_db),
) -> ProductDetailOut:
    result = await db.execute(
        select(Product)
        .where(Product.slug == slug, Product.is_active.is_(True))
        .options(
            selectinload(Product.category),
            selectinload(Product.variants),
            selectinload(Product.images),
            selectinload(Product.reviews),
        )
    )
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return build_product_detail(product)
