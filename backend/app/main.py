from contextlib import asynccontextmanager
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import close_db_pool, init_db_pool
from .routers import giftcards, hotels, profile, unified, wallet
from .services.exchange_rates_sync import sync_exchange_rates
from .services.travelpayouts_sync import sync_travelpayouts_bookings

scheduler = AsyncIOScheduler()


@asynccontextmanager
async def lifespan(_: FastAPI):
    await init_db_pool()
    scheduler.add_job(sync_travelpayouts_bookings, "interval", hours=6, id="tp_reconcile_6h", replace_existing=True)
    scheduler.add_job(sync_exchange_rates, "interval", hours=12, id="fx_sync_12h", replace_existing=True)
    scheduler.start()
    try:
        yield
    finally:
        scheduler.shutdown(wait=False)
        await close_db_pool()


app = FastAPI(
    title="BookBack Multi-OTA & Gift Card Rewards API",
    version="7.0.0",
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.frontend_origin.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(unified.router)
app.include_router(hotels.router)
app.include_router(wallet.router)
app.include_router(giftcards.router)
app.include_router(profile.router)


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "brand": "BookBack",
        "version": "v7.0",
        "klook_program": settings.travelpayouts_klook_program_id,
        "hotellook_enabled": False,
    }
