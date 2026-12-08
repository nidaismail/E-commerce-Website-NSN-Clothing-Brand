from datetime import datetime, timezone
from decimal import Decimal
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.order import PromoCode


def _ensure_aware(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    return dt if dt.tzinfo is not None else dt.replace(tzinfo=timezone.utc)


async def validate_and_calculate_promo(
    db: AsyncSession,
    *,
    code: str,
    subtotal: Decimal,
) -> tuple[PromoCode, Decimal]:
    normalized = code.strip().upper()
    res = await db.execute(select(PromoCode).where(PromoCode.code == normalized))
    promo = res.scalar_one_or_none()
    if not promo or not promo.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or inactive promo code")

    now = datetime.now(timezone.utc)
    starts_at = _ensure_aware(promo.starts_at)
    expires_at = _ensure_aware(promo.expires_at)

    if starts_at and now < starts_at:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Promo code is not active yet")
    if expires_at and now > expires_at:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Promo code has expired")
    if promo.usage_limit is not None and promo.used_count >= promo.usage_limit:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Promo code usage limit reached")
    if subtotal < promo.min_order_amount:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Minimum order amount of PKR {promo.min_order_amount:,.0f} required for this code",
        )

    if promo.discount_type == "percent":
        discount = (subtotal * promo.discount_value / Decimal("100")).quantize(Decimal("0.01"))
        if promo.max_discount_amount is not None:
            discount = min(discount, promo.max_discount_amount)
    else:
        discount = promo.discount_value.quantize(Decimal("0.01"))

    discount = min(discount, subtotal)
    return promo, discount
