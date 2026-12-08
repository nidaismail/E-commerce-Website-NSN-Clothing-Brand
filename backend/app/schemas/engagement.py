import uuid
from datetime import datetime
from pydantic import BaseModel, Field

from app.schemas.catalog import ProductSummaryOut


class ReviewCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    title: str | None = Field(default=None, max_length=150)
    comment: str = Field(min_length=3, max_length=2000)


class ReviewOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    user_name: str
    product_id: uuid.UUID
    rating: int
    title: str | None
    comment: str
    is_verified_purchase: bool
    created_at: datetime


class WishlistItemOut(BaseModel):
    id: uuid.UUID
    created_at: datetime
    product: ProductSummaryOut


class LowStockVariantOut(BaseModel):
    variant_id: uuid.UUID
    product_id: uuid.UUID
    product_name: str
    sku: str
    size: str
    color_name: str
    stock_qty: int


class AdminStatsOut(BaseModel):
    total_revenue: float
    total_orders: int
    pending_orders: int
    total_customers: int
    total_products: int
    orders_by_status: dict[str, int]
    low_stock_variants: list[LowStockVariantOut]
