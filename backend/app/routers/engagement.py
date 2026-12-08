import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.catalog import Product
from app.models.engagement import Review, Wishlist
from app.models.order import Order, OrderItem
from app.models.user import User
from app.schemas.engagement import ReviewCreate, ReviewOut, WishlistItemOut
from app.services.catalog_service import build_product_summary

router = APIRouter(tags=["Engagement"])


@router.get("/wishlist", response_model=list[WishlistItemOut])
async def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[WishlistItemOut]:
    res = await db.execute(
        select(Wishlist)
        .where(Wishlist.user_id == current_user.id)
        .options(
            selectinload(Wishlist.product).selectinload(Product.category),
            selectinload(Wishlist.product).selectinload(Product.variants),
            selectinload(Wishlist.product).selectinload(Product.images),
            selectinload(Wishlist.product).selectinload(Product.reviews),
        )
        .order_by(Wishlist.created_at.desc())
    )
    entries = res.scalars().all()
    return [
        WishlistItemOut(
            id=entry.id,
            created_at=entry.created_at,
            product=build_product_summary(entry.product),
        )
        for entry in entries
        if entry.product and entry.product.is_active
    ]


@router.post("/wishlist/{product_id}", status_code=status.HTTP_201_CREATED)
async def add_to_wishlist(
    product_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    prod = (
        await db.execute(select(Product).where(Product.id == product_id, Product.is_active.is_(True)))
    ).scalar_one_or_none()
    if not prod:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    existing = (
        await db.execute(
            select(Wishlist).where(
                Wishlist.user_id == current_user.id, Wishlist.product_id == product_id
            )
        )
    ).scalar_one_or_none()
    if not existing:
        db.add(Wishlist(user_id=current_user.id, product_id=product_id))
        await db.commit()
    return {"status": "saved"}


@router.delete("/wishlist/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_from_wishlist(
    product_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    entry = (
        await db.execute(
            select(Wishlist).where(
                Wishlist.user_id == current_user.id, Wishlist.product_id == product_id
            )
        )
    ).scalar_one_or_none()
    if entry:
        await db.delete(entry)
        await db.commit()


@router.get("/products/{slug}/reviews", response_model=list[ReviewOut])
async def list_product_reviews(
    slug: str,
    db: AsyncSession = Depends(get_db),
) -> list[ReviewOut]:
    product = (await db.execute(select(Product).where(Product.slug == slug))).scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    res = await db.execute(
        select(Review)
        .where(Review.product_id == product.id)
        .options(selectinload(Review.user))
        .order_by(Review.created_at.desc())
    )
    reviews = res.scalars().all()
    return [
        ReviewOut(
            id=r.id,
            user_id=r.user_id,
            user_name=r.user.full_name if r.user else "Customer",
            product_id=r.product_id,
            rating=r.rating,
            title=r.title,
            comment=r.comment,
            is_verified_purchase=r.is_verified_purchase,
            created_at=r.created_at,
        )
        for r in reviews
    ]


@router.post("/products/{slug}/reviews", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
async def create_product_review(
    slug: str,
    payload: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ReviewOut:
    product = (
        await db.execute(select(Product).where(Product.slug == slug, Product.is_active.is_(True)))
    ).scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    existing = (
        await db.execute(
            select(Review).where(Review.user_id == current_user.id, Review.product_id == product.id)
        )
    ).scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already reviewed this product",
        )

    verified_res = await db.execute(
        select(OrderItem.id)
        .join(Order, OrderItem.order_id == Order.id)
        .where(
            Order.user_id == current_user.id,
            Order.status == "delivered",
            OrderItem.product_id == product.id,
        )
        .limit(1)
    )
    is_verified = verified_res.scalar_one_or_none() is not None

    review = Review(
        user_id=current_user.id,
        product_id=product.id,
        rating=payload.rating,
        title=payload.title.strip() if payload.title else None,
        comment=payload.comment.strip(),
        is_verified_purchase=is_verified,
    )
    db.add(review)
    await db.commit()
    await db.refresh(review)

    return ReviewOut(
        id=review.id,
        user_id=review.user_id,
        user_name=current_user.full_name,
        product_id=review.product_id,
        rating=review.rating,
        title=review.title,
        comment=review.comment,
        is_verified_purchase=review.is_verified_purchase,
        created_at=review.created_at,
    )


@router.delete("/reviews/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_review(
    review_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    review = (await db.execute(select(Review).where(Review.id == review_id))).scalar_one_or_none()
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found")
    if review.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    await db.delete(review)
    await db.commit()
