
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_db
from app.api.v1.auth.router import router as auth_router

from app.api.v1.admin.router import router as admin_router
from app.api.v1.cars.router import router as cars_router

# Initialize FastAPI
app = FastAPI(
    title="VELOX Car Rental API",
    description="Premium Car Rental Platform with AI-powered RAG",
    version="1.0.0",
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    admin_router,
    prefix="/api/v1",
)


# Register API Routers
app.include_router(
    auth_router,
    prefix="/api/v1",
)

app.include_router(cars_router, prefix="/api/v1")

# Root Endpoint
@app.get("/")
async def root():
    return {
        "message": "Welcome to VELOX Car Rental!",
        "status": "success",
        "version": "1.0.0",
    }


# Application Health Check
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "application": "VELOX",
    }


# Database Health Check
@app.get("/health/database")
async def database_health(
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(text("SELECT 1"))

    return {
        "database": "connected",
        "result": result.scalar_one(),
    }
