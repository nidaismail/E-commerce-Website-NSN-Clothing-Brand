import uuid
from decimal import Decimal
from pydantic import BaseModel, Field


class CartItemAdd(BaseModel):
    variant_id: uuid.UUID
    quantity: int = Field(default=1, ge=1, le=50)


class CartItemUpdate(BaseModel):
    quantity: int = Field(ge=0, le=50)


class PromoApplyRequest(BaseModel):
    code: str = Field(min_length=2, max_length=50)


class CartItemOut(BaseModel):
    id: uuid.UUID
    variant_id: uuid.UUID
    product_id: uuid.UUID
    product_name: str
    product_slug: str
    product_image: str | None
    sku: str
    size: str
    color_name: str
    color_hex: str
    unit_price: Decimal
    quantity: int
    line_total: Decimal
    stock_qty: int


class CartOut(BaseModel):
    id: uuid.UUID
    session_token: str | None
    items: list[CartItemOut]
    item_count: int
    subtotal: Decimal
    shipping_fee: Decimal
    free_shipping_threshold: Decimal
    total: Decimal
    currency: str = "PKR"


class PromoPreviewOut(BaseModel):
    code: str
    description: str | None
    discount_type: str
    discount_value: Decimal
    discount_amount: Decimal
    subtotal: Decimal
    shipping_fee: Decimal
    total: Decimal
