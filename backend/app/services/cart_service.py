from decimal import Decimal
import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import settings
from app.models.cart import Cart, CartItem
from app.models.catalog import Product, ProductVariant
from app.schemas.cart import CartItemOut, CartOut


def calculate_shipping_fee(subtotal: Decimal) -> Decimal:
    if subtotal <= Decimal("0.00"):
        return Decimal("0.00")
    threshold = Decimal(str(settings.FREE_SHIPPING_THRESHOLD))
    if subtotal >= threshold:
        return Decimal("0.00")
    return Decimal(str(settings.DEFAULT_SHIPPING_FEE)).quantize(Decimal("0.01"))


async def get_or_create_cart(
    db: AsyncSession,
    *,
    user_id: uuid.UUID | None,
    session_token: str | None,
) -> Cart:
    cart: Cart | None = None
    if user_id:
        res = await db.execute(select(Cart).where(Cart.user_id == user_id))
        cart = res.scalar_one_or_none()
        if not cart:
            cart = Cart(user_id=user_id)
            db.add(cart)
            await db.flush()
        return cart

    token = session_token or uuid.uuid4().hex
    res = await db.execute(select(Cart).where(Cart.session_token == token))
    cart = res.scalar_one_or_none()
    if not cart:
        cart = Cart(session_token=token)
        db.add(cart)
        await db.flush()
    return cart


async def load_cart_with_items(db: AsyncSession, cart_id: uuid.UUID) -> Cart:
    res = await db.execute(
        select(Cart)
        .where(Cart.id == cart_id)
        .options(
            selectinload(Cart.items)
            .selectinload(CartItem.variant)
            .selectinload(ProductVariant.product)
            .selectinload(Product.images)
        )
    )
    return res.scalar_one()


async def merge_guest_cart_into_user(
    db: AsyncSession,
    *,
    session_token: str,
    user_id: uuid.UUID,
) -> None:
    guest_res = await db.execute(
        select(Cart)
        .where(Cart.session_token == session_token, Cart.user_id.is_(None))
        .options(selectinload(Cart.items).selectinload(CartItem.variant))
    )
    guest_cart = guest_res.scalar_one_or_none()
    if not guest_cart or not guest_cart.items:
        return

    user_cart = await get_or_create_cart(db, user_id=user_id, session_token=None)
    user_items_res = await db.execute(select(CartItem).where(CartItem.cart_id == user_cart.id))
    user_items_by_variant = {item.variant_id: item for item in user_items_res.scalars().all()}

    for guest_item in guest_cart.items:
        max_stock = guest_item.variant.stock_qty if guest_item.variant else guest_item.quantity
        if max_stock <= 0:
            continue
        if guest_item.variant_id in user_items_by_variant:
            existing = user_items_by_variant[guest_item.variant_id]
            existing.quantity = min(existing.quantity + guest_item.quantity, max_stock)
        else:
            db.add(
                CartItem(
                    cart_id=user_cart.id,
                    variant_id=guest_item.variant_id,
                    quantity=min(guest_item.quantity, max_stock),
                )
            )

    await db.delete(guest_cart)
    await db.flush()


def serialize_cart(cart: Cart) -> CartOut:
    items_out: list[CartItemOut] = []
    subtotal = Decimal("0.00")
    item_count = 0

    for item in cart.items:
        variant = item.variant
        if not variant or not variant.product:
            continue
        product = variant.product
        unit_price = variant.price_override if variant.price_override is not None else product.base_price
        line_total = (unit_price * item.quantity).quantize(Decimal("0.01"))
        subtotal += line_total
        item_count += item.quantity

        images = sorted(product.images, key=lambda img: (not img.is_primary, img.sort_order))
        primary_image = images[0].url if images else None

        items_out.append(
            CartItemOut(
                id=item.id,
                variant_id=variant.id,
                product_id=product.id,
                product_name=product.name,
                product_slug=product.slug,
                product_image=primary_image,
                sku=variant.sku,
                size=variant.size,
                color_name=variant.color_name,
                color_hex=variant.color_hex,
                unit_price=unit_price,
                quantity=item.quantity,
                line_total=line_total,
                stock_qty=variant.stock_qty,
            )
        )

    shipping_fee = calculate_shipping_fee(subtotal)
    total = (subtotal + shipping_fee).quantize(Decimal("0.01"))

    return CartOut(
        id=cart.id,
        session_token=cart.session_token,
        items=items_out,
        item_count=item_count,
        subtotal=subtotal,
        shipping_fee=shipping_fee,
        free_shipping_threshold=Decimal(str(settings.FREE_SHIPPING_THRESHOLD)).quantize(Decimal("0.01")),
        total=total,
        currency=settings.CURRENCY,
    )
