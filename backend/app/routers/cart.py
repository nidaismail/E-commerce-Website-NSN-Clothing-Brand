import uuid
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_cart_session_token, get_optional_user
from app.models.cart import CartItem
from app.models.catalog import ProductVariant
from app.models.user import User
from app.schemas.cart import CartItemAdd, CartItemUpdate, CartOut, PromoApplyRequest, PromoPreviewOut
from app.services.cart_service import (
    calculate_shipping_fee,
    get_or_create_cart,
    load_cart_with_items,
    serialize_cart,
)
from app.services.promo_service import validate_and_calculate_promo

router = APIRouter(prefix="/cart", tags=["Cart"])


@router.get("", response_model=CartOut)
async def get_cart(
    current_user: User | None = Depends(get_optional_user),
    session_token: str | None = Depends(get_cart_session_token),
    db: AsyncSession = Depends(get_db),
) -> CartOut:
    cart = await get_or_create_cart(
        db,
        user_id=current_user.id if current_user else None,
        session_token=session_token,
    )
    await db.commit()
    loaded = await load_cart_with_items(db, cart.id)
    return serialize_cart(loaded)


@router.post("/items", response_model=CartOut)
async def add_cart_item(
    payload: CartItemAdd,
    current_user: User | None = Depends(get_optional_user),
    session_token: str | None = Depends(get_cart_session_token),
    db: AsyncSession = Depends(get_db),
) -> CartOut:
    variant_res = await db.execute(
        select(ProductVariant).where(
            ProductVariant.id == payload.variant_id, ProductVariant.is_active.is_(True)
        )
    )
    variant = variant_res.scalar_one_or_none()
    if not variant:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product variant not found")
    if variant.stock_qty <= 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This item is out of stock")

    cart = await get_or_create_cart(
        db,
        user_id=current_user.id if current_user else None,
        session_token=session_token,
    )

    existing_res = await db.execute(
        select(CartItem).where(CartItem.cart_id == cart.id, CartItem.variant_id == variant.id)
    )
    existing_item = existing_res.scalar_one_or_none()

    new_qty = (existing_item.quantity + payload.quantity) if existing_item else payload.quantity
    if new_qty > variant.stock_qty:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {variant.stock_qty} item(s) available in stock",
        )

    if existing_item:
        existing_item.quantity = new_qty
    else:
        db.add(CartItem(cart_id=cart.id, variant_id=variant.id, quantity=new_qty))

    await db.commit()
    loaded = await load_cart_with_items(db, cart.id)
    return serialize_cart(loaded)


@router.patch("/items/{item_id}", response_model=CartOut)
async def update_cart_item(
    item_id: uuid.UUID,
    payload: CartItemUpdate,
    current_user: User | None = Depends(get_optional_user),
    session_token: str | None = Depends(get_cart_session_token),
    db: AsyncSession = Depends(get_db),
) -> CartOut:
    cart = await get_or_create_cart(
        db,
        user_id=current_user.id if current_user else None,
        session_token=session_token,
    )
    item_res = await db.execute(
        select(CartItem).where(CartItem.id == item_id, CartItem.cart_id == cart.id)
    )
    item = item_res.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")

    if payload.quantity == 0:
        await db.delete(item)
    else:
        variant = (
            await db.execute(select(ProductVariant).where(ProductVariant.id == item.variant_id))
        ).scalar_one_or_none()
        if not variant or payload.quantity > variant.stock_qty:
            avail = variant.stock_qty if variant else 0
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Only {avail} item(s) available in stock",
            )
        item.quantity = payload.quantity

    await db.commit()
    loaded = await load_cart_with_items(db, cart.id)
    return serialize_cart(loaded)


@router.delete("/items/{item_id}", response_model=CartOut)
async def remove_cart_item(
    item_id: uuid.UUID,
    current_user: User | None = Depends(get_optional_user),
    session_token: str | None = Depends(get_cart_session_token),
    db: AsyncSession = Depends(get_db),
) -> CartOut:
    cart = await get_or_create_cart(
        db,
        user_id=current_user.id if current_user else None,
        session_token=session_token,
    )
    item_res = await db.execute(
        select(CartItem).where(CartItem.id == item_id, CartItem.cart_id == cart.id)
    )
    item = item_res.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")

    await db.delete(item)
    await db.commit()
    loaded = await load_cart_with_items(db, cart.id)
    return serialize_cart(loaded)


@router.post("/apply-promo", response_model=PromoPreviewOut)
async def apply_promo_preview(
    payload: PromoApplyRequest,
    current_user: User | None = Depends(get_optional_user),
    session_token: str | None = Depends(get_cart_session_token),
    db: AsyncSession = Depends(get_db),
) -> PromoPreviewOut:
    cart = await get_or_create_cart(
        db,
        user_id=current_user.id if current_user else None,
        session_token=session_token,
    )
    loaded = await load_cart_with_items(db, cart.id)
    serialized = serialize_cart(loaded)
    if serialized.subtotal <= Decimal("0.00"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Your cart is empty")

    promo, discount = await validate_and_calculate_promo(
        db, code=payload.code, subtotal=serialized.subtotal
    )
    shipping_fee = calculate_shipping_fee(serialized.subtotal)
    total = max(Decimal("0.00"), serialized.subtotal - discount + shipping_fee).quantize(Decimal("0.01"))

    return PromoPreviewOut(
        code=promo.code,
        description=promo.description,
        discount_type=promo.discount_type,
        discount_value=promo.discount_value,
        discount_amount=discount,
        subtotal=serialized.subtotal,
        shipping_fee=shipping_fee,
        total=total,
    )
