import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health_and_catalog_filters(client: AsyncClient) -> None:
    health = await client.get("/health")
    assert health.status_code == 200
    assert health.json()["brand"] == "NSN"
    assert health.json()["currency"] == "PKR"

    cats = await client.get("/api/v1/categories")
    assert cats.status_code == 200
    cat_slugs = [c["slug"] for c in cats.json()]
    assert {"womens-wear", "handmade-purses", "sweaters"}.issubset(set(cat_slugs))

    purses = await client.get("/api/v1/products?category=handmade-purses&handmade=true")
    assert purses.status_code == 200
    data = purses.json()
    assert data["total"] == 3
    assert all(p["is_handmade"] for p in data["items"])

    detail = await client.get("/api/v1/products/meher-handwoven-macrame-pearl-purse")
    assert detail.status_code == 200
    assert len(detail.json()["variants"]) == 3


@pytest.mark.asyncio
async def test_full_customer_checkout_promo_tracking_and_admin_cancel(client: AsyncClient) -> None:
    # 1. Browse a sweater and pick its first variant
    prod_res = await client.get("/api/v1/products/hira-hand-knitted-cable-cardigan")
    assert prod_res.status_code == 200
    product = prod_res.json()
    variant = product["variants"][0]
    initial_stock = variant["stock_qty"]

    # 2. Add to guest cart
    guest_headers = {"X-Cart-Session": "guest-test-session-123"}
    cart_res = await client.post(
        "/api/v1/cart/items",
        json={"variant_id": variant["id"], "quantity": 2},
        headers=guest_headers,
    )
    assert cart_res.status_code == 200
    assert cart_res.json()["item_count"] == 2

    # 3. Register a new customer with the same guest session header -> cart merges automatically
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "sara@nsntest.pk",
            "password": "Password123!",
            "full_name": "Sara Malik",
            "phone": "+92 300 5550199",
        },
        headers=guest_headers,
    )
    assert reg_res.status_code == 201
    token = reg_res.json()["access_token"]
    auth_headers = {"Authorization": f"Bearer {token}"}

    # Verify merged cart
    merged_cart = await client.get("/api/v1/cart", headers=auth_headers)
    assert merged_cart.status_code == 200
    assert merged_cart.json()["item_count"] == 2

    # 4. Preview promo code NSN10
    promo_res = await client.post(
        "/api/v1/cart/apply-promo",
        json={"code": "NSN10"},
        headers=auth_headers,
    )
    assert promo_res.status_code == 200
    assert float(promo_res.json()["discount_amount"]) > 0

    # 5. Save an address and checkout with promo code
    addr_res = await client.post(
        "/api/v1/addresses",
        json={
            "label": "Home",
            "recipient_name": "Sara Malik",
            "phone": "+92 300 5550199",
            "line1": "House 14, Street 6, Gulberg III",
            "city": "Lahore",
            "state": "Punjab",
            "postal_code": "54660",
            "is_default": True,
        },
        headers=auth_headers,
    )
    assert addr_res.status_code == 201
    address_id = addr_res.json()["id"]

    order_res = await client.post(
        "/api/v1/orders",
        json={"address_id": address_id, "promo_code": "NSN10", "notes": "Call before delivery"},
        headers=auth_headers,
    )
    assert order_res.status_code == 201
    order = order_res.json()
    assert order["currency"] == "PKR"
    assert order["status"] == "pending"
    assert order["promo_code_text"] == "NSN10"
    assert float(order["discount_amount"]) > 0

    # Verify stock deducted & cart cleared
    after_prod = (await client.get("/api/v1/products/hira-hand-knitted-cable-cardigan")).json()
    updated_variant = next(v for v in after_prod["variants"] if v["id"] == variant["id"])
    assert updated_variant["stock_qty"] == initial_stock - 2

    empty_cart = (await client.get("/api/v1/cart", headers=auth_headers)).json()
    assert empty_cart["item_count"] == 0

    # 6. Public order tracking
    track_res = await client.post(
        "/api/v1/orders/track",
        json={"order_number": order["order_number"], "email": "sara@nsntest.pk"},
    )
    assert track_res.status_code == 200
    assert track_res.json()["order_number"] == order["order_number"]

    # 7. Wishlist & Reviews
    wl_add = await client.post(f"/api/v1/wishlist/{product['id']}", headers=auth_headers)
    assert wl_add.status_code == 201
    wl_list = await client.get("/api/v1/wishlist", headers=auth_headers)
    assert len(wl_list.json()) == 1

    rev_res = await client.post(
        f"/api/v1/products/{product['slug']}/reviews",
        json={"rating": 5, "title": "Gorgeous knit!", "comment": "Super soft wool and lovely craftsmanship."},
        headers=auth_headers,
    )
    assert rev_res.status_code == 201

    # 8. Normal customer cannot access admin endpoints
    forbidden = await client.get("/api/v1/admin/stats", headers=auth_headers)
    assert forbidden.status_code == 403

    # 9. Admin login, view stats, cancel order -> stock restored
    admin_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "admin@nsn.pk", "password": "Admin@123"},
    )
    assert admin_login.status_code == 200
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    stats = await client.get("/api/v1/admin/stats", headers=admin_headers)
    assert stats.status_code == 200
    assert stats.json()["total_orders"] == 1

    cancel_res = await client.patch(
        f"/api/v1/admin/orders/{order['id']}/status",
        json={"status": "cancelled"},
        headers=admin_headers,
    )
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "cancelled"

    restored_prod = (await client.get("/api/v1/products/hira-hand-knitted-cable-cardigan")).json()
    restored_variant = next(v for v in restored_prod["variants"] if v["id"] == variant["id"])
    assert restored_variant["stock_qty"] == initial_stock
