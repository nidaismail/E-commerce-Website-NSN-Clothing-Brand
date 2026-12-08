import uuid
from datetime import datetime
from decimal import Decimal
from typing import Any
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ShippingAddressInput(BaseModel):
    recipient_name: str = Field(min_length=2, max_length=150)
    phone: str = Field(min_length=7, max_length=30)
    line1: str = Field(min_length=3, max_length=255)
    line2: str | None = Field(default=None, max_length=255)
    city: str = Field(min_length=2, max_length=100)
    state: str | None = Field(default=None, max_length=100)
    postal_code: str | None = Field(default=None, max_length=20)
    country: str = Field(default="Pakistan", max_length=80)


class OrderCreate(BaseModel):
    address_id: uuid.UUID | None = None
    shipping_address: ShippingAddressInput | None = None
    guest_email: EmailStr | None = None
    promo_code: str | None = Field(default=None, max_length=50)
    payment_method: str = Field(default="cod", max_length=30)
    notes: str | None = Field(default=None, max_length=500)


class OrderTrackRequest(BaseModel):
    order_number: str = Field(min_length=4, max_length=40)
    email: EmailStr


class OrderStatusUpdate(BaseModel):
    status: str = Field(pattern="^(pending|confirmed|packed|shipped|delivered|cancelled)$")
    payment_status: str | None = Field(default=None, pattern="^(unpaid|paid|refunded)$")
    tracking_number: str | None = Field(default=None, max_length=120)


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    variant_id: uuid.UUID | None
    product_id: uuid.UUID | None
    product_name: str
    product_slug: str | None
    product_image: str | None
    sku: str
    size: str
    color_name: str
    unit_price: Decimal
    quantity: int
    line_total: Decimal


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    order_number: str
    user_id: uuid.UUID | None
    guest_email: str | None
    status: str
    payment_method: str
    payment_status: str
    currency: str
    shipping_address: dict[str, Any]
    promo_code_text: str | None
    subtotal: Decimal
    discount_amount: Decimal
    shipping_fee: Decimal
    total: Decimal
    tracking_number: str | None
    notes: str | None
    created_at: datetime
    updated_at: datetime
    items: list[OrderItemOut]


class PromoCodeCreate(BaseModel):
    code: str = Field(min_length=2, max_length=50)
    description: str | None = Field(default=None, max_length=255)
    discount_type: str = Field(pattern="^(percent|fixed)$")
    discount_value: Decimal = Field(gt=0)
    min_order_amount: Decimal = Field(default=Decimal("0.00"), ge=0)
    max_discount_amount: Decimal | None = Field(default=None, gt=0)
    usage_limit: int | None = Field(default=None, ge=1)
    starts_at: datetime | None = None
    expires_at: datetime | None = None
    is_active: bool = True


class PromoCodeUpdate(BaseModel):
    description: str | None = Field(default=None, max_length=255)
    discount_type: str | None = Field(default=None, pattern="^(percent|fixed)$")
    discount_value: Decimal | None = Field(default=None, gt=0)
    min_order_amount: Decimal | None = Field(default=None, ge=0)
    max_discount_amount: Decimal | None = Field(default=None, gt=0)
    usage_limit: int | None = Field(default=None, ge=1)
    starts_at: datetime | None = None
    expires_at: datetime | None = None
    is_active: bool | None = None


class PromoCodeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    code: str
    description: str | None
    discount_type: str
    discount_value: Decimal
    min_order_amount: Decimal
    max_discount_amount: Decimal | None
    usage_limit: int | None
    used_count: int
    starts_at: datetime | None
    expires_at: datetime | None
    is_active: bool
    created_at: datetime
