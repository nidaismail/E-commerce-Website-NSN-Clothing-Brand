# NSN — Women's Wear, Handmade Purses & Sweaters (Full-Stack E-Commerce)

Modern full-stack e-commerce platform for **NSN** (currency: **PKR**) built with **FastAPI**, **PostgreSQL**, **SQLAlchemy 2.0 + Alembic**, and **Next.js (TypeScript + Tailwind CSS)**.

---

## Project Structure

```text
nsn_website/
├── docker-compose.yml       # PostgreSQL 16 local container
├── .env                     # Shared environment variables
├── backend/                 # FastAPI REST API, SQLAlchemy models, Alembic migrations, pytest
└── frontend/                # Next.js App Router storefront + /admin studio dashboard
```

---

## Quick Start (Local Development on Windows)

### 1. Start PostgreSQL
Open **Docker Desktop**, then run from the project root:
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
