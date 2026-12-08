from datetime import datetime, timezone
from decimal import Decimal
import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import get_cart_session_token, get_current_user, get_optional_user
from app.models.cart import CartItem
from app.models.catalog import Product, ProductVariant
from app.models.order import Order, OrderItem
from app.models.user import Address, User
from app.schemas.order import OrderCreate, OrderOut, OrderTrackRequest
from app.services.cart_service import calculate_shipping_fee, get_or_create_cart, load_cart_with_items
from app.services.promo_service import validate_and_calculate_promo

router = APIRouter(prefix="/orders", tags=["Orders"])


def _generate_order_number() -> str:
    date_part = datetime.now(timezone.utc).strftime("%Y%m%d")
    suffix = secrets.token_hex(2).upper()
    return f"NSN-{date_part}-{suffix}"


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
async def create_order(
    payload: OrderCreate,
    current_user: User | None = Depends(get_optional_user),
    session_token: str | None = Depends(get_cart_session_token),
    db: AsyncSession = Depends(get_db),
) -> OrderOut:
    # Resolve shipping address
    shipping_snapshot: dict | None = None
    if payload.address_id:
        if not current_user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Login required to use a saved address",
            )
        addr = (
            await db.execute(
                select(Address).where(
                    Address.id == payload.address_id, Address.user_id == current_user.id
                )
            )
        ).scalar_one_or_none()
        if not addr:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved address not found")
        shipping_snapshot = {
            "recipient_name": addr.recipient_name,
            "phone": addr.phone,
            "line1": addr.line1,
            "line2": addr.line2,
            "city": addr.city,
            "state": addr.state,
            "postal_code": addr.postal_code,
            "country": addr.country,
        }
    elif payload.shipping_address:
        shipping_snapshot = payload.shipping_address.model_dump()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide a shipping address",
        )

    guest_email = (
        payload.guest_email.lower().strip()
        if payload.guest_email
        else (current_user.email if current_user else None)
    )
    if not current_user and not guest_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is required for guest checkout so you can track your order",
        )

    cart = await get_or_create_cart(
        db,
        user_id=current_user.id if current_user else None,
        session_token=session_token,
    )
    loaded_cart = await load_cart_with_items(db, cart.id)
    if not loaded_cart.items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Your cart is empty")

    # Lock variants in deterministic order to prevent overselling
    variant_ids = sorted({item.variant_id for item in loaded_cart.items}, key=str)
    lock_query = (
        select(ProductVariant)
        .where(ProductVariant.id.in_(variant_ids))
        .options(selectinload(ProductVariant.product).selectinload(Product.images))
        .with_for_update()
    )
    locked_variants = {v.id: v for v in (await db.execute(lock_query)).scalars().all()}

    subtotal = Decimal("0.00")
    order_items_to_create: list[OrderItem] = []

    for cart_item in loaded_cart.items:
        variant = locked_variants.get(cart_item.variant_id)
        if not variant or not variant.is_active or not variant.product or not variant.product.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="One or more items in your cart are no longer available",
            )
        if variant.stock_qty < cart_item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for {variant.product.name} ({variant.size} / {variant.color_name}). Only {variant.stock_qty} left.",
            )

        product = variant.product
        unit_price = variant.price_override if variant.price_override is not None else product.base_price
        line_total = (unit_price * cart_item.quantity).quantize(Decimal("0.01"))
        subtotal += line_total

        images = sorted(product.images, key=lambda img: (not img.is_primary, img.sort_order))
        primary_image = images[0].url if images else None

        # Deduct stock atomically
        variant.stock_qty -= cart_item.quantity

        order_items_to_create.append(
            OrderItem(
                variant_id=variant.id,
                product_id=product.id,
                product_name=product.name,
                product_slug=product.slug,
                product_image=primary_image,
                sku=variant.sku,
                size=variant.size,
                color_name=variant.color_name,
                unit_price=unit_price,
                quantity=cart_item.quantity,
                line_total=line_total,
            )
        )

    discount_amount = Decimal("0.00")
    promo_code_id = None
    promo_code_text = None
    if payload.promo_code and payload.promo_code.strip():
        promo, discount_amount = await validate_and_calculate_promo(
            db, code=payload.promo_code, subtotal=subtotal
        )
        promo.used_count += 1
        promo_code_id = promo.id
        promo_code_text = promo.code

    shipping_fee = calculate_shipping_fee(subtotal)
    total = max(Decimal("0.00"), subtotal - discount_amount + shipping_fee).quantize(Decimal("0.01"))

    order = Order(
        order_number=_generate_order_number(),
        user_id=current_user.id if current_user else None,
        guest_email=guest_email,
        status="pending",
        payment_method=payload.payment_method,
        payment_status="unpaid",
        currency=settings.CURRENCY,
        shipping_address=shipping_snapshot,
        promo_code_id=promo_code_id,
        promo_code_text=promo_code_text,
        subtotal=subtotal,
        discount_amount=discount_amount,
        shipping_fee=shipping_fee,
        total=total,
        notes=payload.notes,
        items=order_items_to_create,
    )
    db.add(order)

    # Clear cart items
    await db.execute(delete(CartItem).where(CartItem.cart_id == loaded_cart.id))
    loaded_cart.items.clear()

    await db.commit()

    refreshed = (
        await db.execute(
            select(Order).where(Order.id == order.id).options(selectinload(Order.items))
        )
    ).scalar_one()
    return OrderOut.model_validate(refreshed)


@router.get("", response_model=list[OrderOut])
async def list_my_orders(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[OrderOut]:
    res = await db.execute(
        select(Order)
        .where(Order.user_id == current_user.id)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.desc())
    )
    return [OrderOut.model_validate(o) for o in res.scalars().all()]


@router.post("/track", response_model=OrderOut)
async def track_order(
    payload: OrderTrackRequest,
    db: AsyncSession = Depends(get_db),
) -> OrderOut:
    order_num = payload.order_number.strip().upper()
    email_norm = payload.email.lower().strip()

    res = await db.execute(
        select(Order)
        .where(Order.order_number == order_num)
        .options(selectinload(Order.items), selectinload(Order.user))
    )
    order = res.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    owner_email = (order.user.email if order.user else order.guest_email) or ""
    if owner_email.lower() != email_norm and (order.guest_email or "").lower() != email_norm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found for the provided email",
        )
    return OrderOut.model_validate(order)


@router.get("/{order_number}", response_model=OrderOut)
async def get_my_order(
    order_number: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> OrderOut:
    res = await db.execute(
        select(Order)
        .where(Order.order_number == order_number.strip().upper())
        .options(selectinload(Order.items))
    )
    order = res.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    if order.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view this order")
    return OrderOut.model_validate(order)
