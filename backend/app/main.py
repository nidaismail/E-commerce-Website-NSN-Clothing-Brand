from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.routers import addresses, admin, auth, cart, catalog, engagement, orders

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="NSN Women's Wear, Handmade Purses & Sweaters — E-Commerce REST API (PKR)",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

uploads_path = Path(settings.UPLOAD_DIR)
uploads_path.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_path)), name="uploads")

prefix = settings.API_V1_PREFIX
app.include_router(auth.router, prefix=prefix)
app.include_router(addresses.router, prefix=prefix)
app.include_router(catalog.router, prefix=prefix)
app.include_router(cart.router, prefix=prefix)
app.include_router(orders.router, prefix=prefix)
app.include_router(engagement.router, prefix=prefix)
app.include_router(admin.router, prefix=prefix)


@app.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    return {"status": "ok", "brand": "NSN", "currency": settings.CURRENCY}
