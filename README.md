# NSN — Women's Wear, Handmade Purses & Sweaters (Full-Stack E-Commerce)

Modern full-stack e-commerce platform for **NSN** (currency: **PKR**) built with **FastAPI**, **PostgreSQL**, **SQLAlchemy 2.0 + Alembic**, and **Next.js (TypeScript + Tailwind CSS)**.

---

## Preview

### Interactive 3D Garment Rail Showroom (Home)
![NSN 3D Garment Rail Showroom](docs/screenshots/home-rack.png)

### Studio Catalog & Filters
![NSN Shop Catalog](docs/screenshots/shop-catalog.png)

### Product Detail, Variants & Reviews
![NSN Product Detail Page](docs/screenshots/product-detail.png)

---

## Highlights & Features

- **Interactive 3D Garment Rail Hero**: Brushed-metal boutique rail where women's dresses, handmade purses, and knit sweaters glide smoothly one by one with category switching, keyboard/swipe controls, and auto-rotation.
- **Full Clothing Catalog (PKR)**: Categories (`Women's Wear`, `Handmade Purses`, `Sweaters & Knitwear`), size/color variants with live stock counts, handmade badge filtering, search, sorting, and pagination.
- **Shopping Bag, Promos & Transactional Checkout**: Guest + logged-in cart with automatic merge on login, free shipping meter (free above PKR 5,000), promo codes (`NSN10`, `WELCOME500`), Cash on Delivery (COD) checkout with PostgreSQL row-level stock locking (`SELECT ... FOR UPDATE`), and public order tracking.
- **Customer Accounts & Engagement**: JWT authentication (access + refresh tokens), saved shipping addresses, order history, wishlists, and verified-purchase product reviews.
- **NSN Studio Admin Panel (`/admin`)**: Revenue & order analytics, low-stock variant alerts, product/category/promo CRUD, multipart image uploads, and order status workflow with automatic stock restoration on cancel.

---

## Project Structure

```text
nsn_website/
├── docker-compose.yml       # PostgreSQL 16 local container
├── .env.example             # Shared environment variables template
├── docs/screenshots/        # README preview screenshots
├── backend/                 # FastAPI REST API, SQLAlchemy models, Alembic migrations, pytest
└── frontend/                # Next.js App Router storefront + /admin studio dashboard
```

---

## Quick Start (Local Development on Windows)

### 1. Start PostgreSQL
Open **Docker Desktop**, copy `.env.example` to `.env` (if not already present), then run from the project root:
```powershell
docker compose up -d
```

### 2. Run Database Migrations & Seed NSN Catalog
```powershell
cd backend
.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\python.exe -m app.seeds.seed_data
```

### 3. Start the FastAPI Backend (`http://localhost:8000`)
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```
- Interactive Swagger API Docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

### 4. Start the Next.js Frontend (`http://localhost:3000`)
In a second terminal:
```powershell
cd frontend
npm run dev
```

---

## Seeded Accounts & Promo Codes

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@nsn.pk` | `Admin@123` |
| **Customer** | `ayesha@example.com` | `Customer@123` |

- **Promo Codes**: `NSN10` (10% off orders ≥ PKR 3,000) and `WELCOME500` (PKR 500 off orders ≥ PKR 4,000)
- **Shipping**: PKR 250 nationwide Cash on Delivery (free on orders ≥ PKR 5,000)

---

## Running Backend Tests

```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```
