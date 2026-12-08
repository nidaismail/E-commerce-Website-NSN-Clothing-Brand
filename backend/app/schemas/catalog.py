import uuid
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field


class CategoryBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    slug: str | None = Field(default=None, max_length=140)
    description: str | None = None
    image_url: str | None = None
    parent_id: uuid.UUID | None = None
    sort_order: int = 0
    is_active: bool = True


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    slug: str | None = Field(default=None, max_length=140)
    description: str | None = None
    image_url: str | None = None
    parent_id: uuid.UUID | None = None
    sort_order: int | None = None
    is_active: bool | None = None


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    slug: str
    description: str | None
    image_url: str | None
    parent_id: uuid.UUID | None
    sort_order: int
    is_active: bool
    product_count: int = 0


class VariantCreate(BaseModel):
    sku: str = Field(min_length=2, max_length=80)
    size: str = Field(min_length=1, max_length=30)
    color_name: str = Field(min_length=1, max_length=60)
    color_hex: str = Field(default="#1F1F1F", max_length=16)
    price_override: Decimal | None = Field(default=None, ge=0)
    stock_qty: int = Field(default=0, ge=0)
    is_active: bool = True


class VariantUpdate(BaseModel):
    sku: str | None = Field(default=None, min_length=2, max_length=80)
    size: str | None = Field(default=None, min_length=1, max_length=30)
    color_name: str | None = Field(default=None, min_length=1, max_length=60)
    color_hex: str | None = Field(default=None, max_length=16)
    price_override: Decimal | None = Field(default=None, ge=0)
    stock_qty: int | None = Field(default=None, ge=0)
    is_active: bool | None = None


class VariantOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    product_id: uuid.UUID
    sku: str
    size: str
    color_name: str
    color_hex: str
    price_override: Decimal | None
    stock_qty: int
    is_active: bool


class ProductImageCreate(BaseModel):
    url: str = Field(max_length=500)
    variant_id: uuid.UUID | None = None
    alt_text: str | None = None
    is_primary: bool = False
    sort_order: int = 0


class ProductImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    product_id: uuid.UUID
    variant_id: uuid.UUID | None
    url: str
    alt_text: str | None
    is_primary: bool
    sort_order: int


class ProductCreate(BaseModel):
    category_id: uuid.UUID
    name: str = Field(min_length=2, max_length=200)
    slug: str | None = Field(default=None, max_length=220)
    description: str = ""
    base_price: Decimal = Field(gt=0)
    compare_at_price: Decimal | None = Field(default=None, gt=0)
    material: str | None = Field(default=None, max_length=200)
    care_instructions: str | None = None
    is_handmade: bool = False
    is_featured: bool = False
    is_active: bool = True
    variants: list[VariantCreate] = Field(default_factory=list)
    images: list[ProductImageCreate] = Field(default_factory=list)


class ProductUpdate(BaseModel):
    category_id: uuid.UUID | None = None
    name: str | None = Field(default=None, min_length=2, max_length=200)
    slug: str | None = Field(default=None, max_length=220)
    description: str | None = None
    base_price: Decimal | None = Field(default=None, gt=0)
    compare_at_price: Decimal | None = Field(default=None, ge=0)
    material: str | None = None
    care_instructions: str | None = None
    is_handmade: bool | None = None
    is_featured: bool | None = None
    is_active: bool | None = None


class ProductSummaryOut(BaseModel):
    id: uuid.UUID
    category_id: uuid.UUID
    category_name: str
    category_slug: str
    name: str
    slug: str
    base_price: Decimal
    compare_at_price: Decimal | None
    is_handmade: bool
    is_featured: bool
    is_active: bool
    primary_image: str | None
    hover_image: str | None
    available_colors: list[dict[str, str]]
    available_sizes: list[str]
    total_stock: int
    avg_rating: float
    review_count: int
    created_at: datetime


class ProductDetailOut(ProductSummaryOut):
    description: str
    material: str | None
    care_instructions: str | None
    variants: list[VariantOut]
    images: list[ProductImageOut]


class PaginatedProductsOut(BaseModel):
    items: list[ProductSummaryOut]
    total: int
    page: int
    page_size: int
    pages: int
