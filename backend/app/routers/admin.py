import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.deps import require_admin
from app.models.catalog import Category, Product, ProductImage, ProductVariant
from app.models.order import Order, PromoCode
from app.models.user import User
from app.schemas.catalog import (
    CategoryCreate,
    CategoryOut,
    CategoryUpdate,
    ProductCreate,
    ProductDetailOut,
    ProductImageOut,
    ProductSummaryOut,
    ProductUpdate,
    VariantCreate,
    VariantOut,
    VariantUpdate,
)
from app.schemas.engagement import AdminStatsOut, LowStockVariantOut
from app.schemas.order import (
    OrderOut,
    OrderStatusUpdate,
    PromoCodeCreate,
    PromoCodeOut,
    PromoCodeUpdate,
)
from app.services.catalog_service import build_product_detail, build_product_summary, slugify
from app.services.storage_service import save_upload_image

router = APIRouter(prefix="/admin", tags=["Admin"], dependencies=[Depends(require_admin)])


# ---------------------------------------------------------------------------
# Dashboard Analytics
# ---------------------------------------------------------------------------
@router.get("/stats", response_model=AdminStatsOut)
async def get_admin_stats(db: AsyncSession = Depends(get_db)) -> AdminStatsOut:
    revenue_res = await db.execute(
        select(func.coalesce(func.sum(Order.total), 0)).where(Order.status != "cancelled")
    )
    total_revenue = float(revenue_res.scalar() or 0)

    total_orders = int((await db.execute(select(func.count(Order.id)))).scalar() or 0)
    pending_orders = int(
        (await db.execute(select(func.count(Order.id)).where(Order.status == "pending"))).scalar()
        or 0
    )
    total_customers = int(
        (await db.execute(select(func.count(User.id)).where(User.role == "customer"))).scalar()
        or 0
    )
    total_products = int((await db.execute(select(func.count(Product.id)))).scalar() or 0)

    status_rows = (
        await db.execute(select(Order.status, func.count(Order.id)).group_by(Order.status))
    ).all()
    orders_by_status = {row[0]: int(row[1]) for row in status_rows}

    low_stock_res = await db.execute(
        select(ProductVariant)
        .where(ProductVariant.is_active.is_(True), ProductVariant.stock_qty <= 5)
        .options(selectinload(ProductVariant.product))
        .order_by(ProductVariant.stock_qty.asc())
        .limit(15)
    )
    low_stock_variants = [
        LowStockVariantOut(
            variant_id=v.id,
            product_id=v.product_id,
            product_name=v.product.name if v.product else "",
            sku=v.sku,
            size=v.size,
            color_name=v.color_name,
            stock_qty=v.stock_qty,
        )
        for v in low_stock_res.scalars().all()
    ]

    return AdminStatsOut(
        total_revenue=total_revenue,
        total_orders=total_orders,
        pending_orders=pending_orders,
        total_customers=total_customers,
        total_products=total_products,
        orders_by_status=orders_by_status,
        low_stock_variants=low_stock_variants,
    )


# ---------------------------------------------------------------------------
# Categories Management
# ---------------------------------------------------------------------------
@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
async def create_category(
    payload: CategoryCreate, db: AsyncSession = Depends(get_db)
) -> CategoryOut:
    slug = slugify(payload.slug or payload.name)
    existing = (await db.execute(select(Category).where(Category.slug == slug))).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Category slug already exists")

    category = Category(
        name=payload.name.strip(),
        slug=slug,
        description=payload.description,
        image_url=payload.image_url,
        parent_id=payload.parent_id,
        sort_order=payload.sort_order,
        is_active=payload.is_active,
    )
    db.add(category)
    await db.commit()
    await db.refresh(category)
    return CategoryOut.model_validate(category)


@router.patch("/categories/{category_id}", response_model=CategoryOut)
async def update_category(
    category_id: uuid.UUID, payload: CategoryUpdate, db: AsyncSession = Depends(get_db)
) -> CategoryOut:
    category = (await db.execute(select(Category).where(Category.id == category_id))).scalar_one_or_none()
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    data = payload.model_dump(exclude_unset=True)
    if "slug" in data and data["slug"]:
        data["slug"] = slugify(data["slug"])
    for key, val in data.items():
        setattr(category, key, val)
    await db.commit()
    await db.refresh(category)
    return CategoryOut.model_validate(category)


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(category_id: uuid.UUID, db: AsyncSession = Depends(get_db)) -> None:
    category = (await db.execute(select(Category).where(Category.id == category_id))).scalar_one_or_none()
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    linked = (
        await db.execute(select(Product.id).where(Product.category_id == category_id).limit(1))
    ).scalar_one_or_none()
    if linked:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete category with existing products. Move or delete products first.",
        )
    await db.delete(category)
    await db.commit()


# ---------------------------------------------------------------------------
# Products, Variants & Images Management
# ---------------------------------------------------------------------------
@router.get("/products", response_model=list[ProductSummaryOut])
async def admin_list_products(db: AsyncSession = Depends(get_db)) -> list[ProductSummaryOut]:
    res = await db.execute(
        select(Product)
        .options(
            selectinload(Product.category),
            selectinload(Product.variants),
            selectinload(Product.images),
            selectinload(Product.reviews),
        )
        .order_by(Product.created_at.desc())
    )
    return [build_product_summary(p) for p in res.scalars().unique().all()]


@router.get("/products/{product_id}", response_model=ProductDetailOut)
async def admin_get_product(
    product_id: uuid.UUID, db: AsyncSession = Depends(get_db)
) -> ProductDetailOut:
    res = await db.execute(
        select(Product)
        .where(Product.id == product_id)
        .options(
            selectinload(Product.category),
            selectinload(Product.variants),
            selectinload(Product.images),
            selectinload(Product.reviews),
        )
    )
    product = res.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return build_product_detail(product)


@router.post("/products", response_model=ProductDetailOut, status_code=status.HTTP_201_CREATED)
async def create_product(
    payload: ProductCreate, db: AsyncSession = Depends(get_db)
) -> ProductDetailOut:
    category = (
        await db.execute(select(Category).where(Category.id == payload.category_id))
    ).scalar_one_or_none()
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    slug = slugify(payload.slug or payload.name)
    existing = (await db.execute(select(Product).where(Product.slug == slug))).scalar_one_or_none()
    if existing:
        slug = f"{slug}-{uuid.uuid4().hex[:5]}"

    product = Product(
        category_id=payload.category_id,
        name=payload.name.strip(),
        slug=slug,
        description=payload.description,
        base_price=payload.base_price,
        compare_at_price=payload.compare_at_price,
        material=payload.material,
        care_instructions=payload.care_instructions,
        is_handmade=payload.is_handmade,
        is_featured=payload.is_featured,
        is_active=payload.is_active,
    )
    db.add(product)
    await db.flush()

    for v in payload.variants:
        db.add(ProductVariant(product_id=product.id, **v.model_dump()))
    for idx, img in enumerate(payload.images):
        db.add(
            ProductImage(
                product_id=product.id,
                url=img.url,
                variant_id=img.variant_id,
                alt_text=img.alt_text or product.name,
                is_primary=img.is_primary or idx == 0,
                sort_order=img.sort_order or idx,
            )
        )

    await db.commit()
    return await admin_get_product(product.id, db)


@router.patch("/products/{product_id}", response_model=ProductDetailOut)
async def update_product(
    product_id: uuid.UUID, payload: ProductUpdate, db: AsyncSession = Depends(get_db)
) -> ProductDetailOut:
    product = (await db.execute(select(Product).where(Product.id == product_id))).scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    data = payload.model_dump(exclude_unset=True)
    if "slug" in data and data["slug"]:
        data["slug"] = slugify(data["slug"])
    for key, val in data.items():
        setattr(product, key, val)

    await db.commit()
    return await admin_get_product(product.id, db)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(product_id: uuid.UUID, db: AsyncSession = Depends(get_db)) -> None:
    product = (await db.execute(select(Product).where(Product.id == product_id))).scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    await db.delete(product)
    await db.commit()


@router.post("/products/{product_id}/variants", response_model=VariantOut, status_code=status.HTTP_201_CREATED)
async def create_variant(
    product_id: uuid.UUID, payload: VariantCreate, db: AsyncSession = Depends(get_db)
) -> VariantOut:
    product = (await db.execute(select(Product).where(Product.id == product_id))).scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    existing_sku = (
        await db.execute(select(ProductVariant).where(ProductVariant.sku == payload.sku))
    ).scalar_one_or_none()
    if existing_sku:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="SKU already exists")

    variant = ProductVariant(product_id=product_id, **payload.model_dump())
    db.add(variant)
    await db.commit()
    await db.refresh(variant)
    return VariantOut.model_validate(variant)


@router.patch("/variants/{variant_id}", response_model=VariantOut)
async def update_variant(
    variant_id: uuid.UUID, payload: VariantUpdate, db: AsyncSession = Depends(get_db)
) -> VariantOut:
    variant = (
        await db.execute(select(ProductVariant).where(ProductVariant.id == variant_id))
    ).scalar_one_or_none()
    if not variant:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Variant not found")

    for key, val in payload.model_dump(exclude_unset=True).items():
        setattr(variant, key, val)
    await db.commit()
    await db.refresh(variant)
    return VariantOut.model_validate(variant)


@router.delete("/variants/{variant_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_variant(variant_id: uuid.UUID, db: AsyncSession = Depends(get_db)) -> None:
    variant = (
        await db.execute(select(ProductVariant).where(ProductVariant.id == variant_id))
    ).scalar_one_or_none()
    if not variant:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Variant not found")
    await db.delete(variant)
    await db.commit()


@router.post("/products/{product_id}/images", response_model=ProductImageOut, status_code=status.HTTP_201_CREATED)
async def upload_product_image(
    product_id: uuid.UUID,
    file: UploadFile = File(...),
    alt_text: str | None = Form(default=None),
    is_primary: bool = Form(default=False),
    db: AsyncSession = Depends(get_db),
) -> ProductImageOut:
    product = (
        await db.execute(
            select(Product).where(Product.id == product_id).options(selectinload(Product.images))
        )
    ).scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    url = await save_upload_image(file, subfolder="products")
    if is_primary:
        for existing in product.images:
            existing.is_primary = False

    img = ProductImage(
        product_id=product_id,
        url=url,
        alt_text=alt_text or product.name,
        is_primary=is_primary or len(product.images) == 0,
        sort_order=len(product.images),
    )
    db.add(img)
    await db.commit()
    await db.refresh(img)
    return ProductImageOut.model_validate(img)


# ---------------------------------------------------------------------------
# Orders Management
# ---------------------------------------------------------------------------
@router.get("/orders", response_model=list[OrderOut])
async def admin_list_orders(
    status_filter: str | None = Query(default=None, alias="status"),
    db: AsyncSession = Depends(get_db),
) -> list[OrderOut]:
    query = select(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc())
    if status_filter:
        query = query.where(Order.status == status_filter)
    res = await db.execute(query)
    return [OrderOut.model_validate(o) for o in res.scalars().all()]


@router.patch("/orders/{order_id}/status", response_model=OrderOut)
async def admin_update_order_status(
    order_id: uuid.UUID, payload: OrderStatusUpdate, db: AsyncSession = Depends(get_db)
) -> OrderOut:
    res = await db.execute(
        select(Order).where(Order.id == order_id).options(selectinload(Order.items))
    )
    order = res.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    prev_status = order.status
    order.status = payload.status
    if payload.payment_status is not None:
        order.payment_status = payload.payment_status
    elif payload.status == "delivered" and order.payment_method == "cod":
        order.payment_status = "paid"
    if payload.tracking_number is not None:
        order.tracking_number = payload.tracking_number.strip() or None

    # Restore inventory if transitioning into cancelled for the first time
    if payload.status == "cancelled" and prev_status != "cancelled":
        for item in order.items:
            if item.variant_id:
                variant = (
                    await db.execute(
                        select(ProductVariant).where(ProductVariant.id == item.variant_id)
                    )
                ).scalar_one_or_none()
                if variant:
                    variant.stock_qty += item.quantity

    await db.commit()
    refreshed = (
        await db.execute(select(Order).where(Order.id == order.id).options(selectinload(Order.items)))
    ).scalar_one()
    return OrderOut.model_validate(refreshed)


# ---------------------------------------------------------------------------
# Promo Codes Management
# ---------------------------------------------------------------------------
@router.get("/promo-codes", response_model=list[PromoCodeOut])
async def admin_list_promo_codes(db: AsyncSession = Depends(get_db)) -> list[PromoCodeOut]:
    res = await db.execute(select(PromoCode).order_by(PromoCode.created_at.desc()))
    return [PromoCodeOut.model_validate(p) for p in res.scalars().all()]


@router.post("/promo-codes", response_model=PromoCodeOut, status_code=status.HTTP_201_CREATED)
async def admin_create_promo_code(
    payload: PromoCodeCreate, db: AsyncSession = Depends(get_db)
) -> PromoCodeOut:
    code_upper = payload.code.strip().upper()
    existing = (
        await db.execute(select(PromoCode).where(PromoCode.code == code_upper))
    ).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Promo code already exists")

    promo = PromoCode(
        code=code_upper,
        description=payload.description,
        discount_type=payload.discount_type,
        discount_value=payload.discount_value,
        min_order_amount=payload.min_order_amount,
        max_discount_amount=payload.max_discount_amount,
        usage_limit=payload.usage_limit,
        starts_at=payload.starts_at,
        expires_at=payload.expires_at,
        is_active=payload.is_active,
    )
    db.add(promo)
    await db.commit()
    await db.refresh(promo)
    return PromoCodeOut.model_validate(promo)


@router.patch("/promo-codes/{promo_id}", response_model=PromoCodeOut)
async def admin_update_promo_code(
    promo_id: uuid.UUID, payload: PromoCodeUpdate, db: AsyncSession = Depends(get_db)
) -> PromoCodeOut:
    promo = (await db.execute(select(PromoCode).where(PromoCode.id == promo_id))).scalar_one_or_none()
    if not promo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Promo code not found")

    for key, val in payload.model_dump(exclude_unset=True).items():
        setattr(promo, key, val)
    await db.commit()
    await db.refresh(promo)
    return PromoCodeOut.model_validate(promo)
