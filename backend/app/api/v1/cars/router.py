
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_db
from app.api.v1.cars.service import CarService
from app.api.v1.cars.schemas import (
    CarCreate,
    CarUpdate,
    CarResponse,
)
from app.api.v1.auth.dependencies import require_roles
from fastapi import UploadFile, File
from app.services.cloudinary_service import upload_car_image


router = APIRouter(
    prefix="/cars",
    tags=["Cars"],
)


# Create a car - Admin only
@router.post(
    "",
    response_model=CarResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_car(
    car_data: CarCreate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_roles("admin", "super_admin")),
):
    service = CarService(db)
    return await service.create_car(car_data)


# Get all active cars - Public
@router.get("", response_model=list[CarResponse])
async def get_cars(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None, max_length=100),
    category: Literal["sedan", "suv", "sports", "luxury"] | None = None,
    transmission: Literal["automatic", "manual"] | None = None,
    fuel_type: Literal["petrol", "diesel", "electric", "hybrid"] | None = None,
    min_price: float | None = Query(default=None, ge=0),
    max_price: float | None = Query(default=None, ge=0),
    seats: int | None = Query(default=None, ge=1, le=20),
    sort_by: Literal["created_at", "daily_rate", "year", "brand"] = "created_at",
    sort_order: Literal["asc", "desc"] = "desc",
    db: AsyncSession = Depends(get_db),
):
    car_service = CarService(db)

    return await car_service.get_cars(
        skip=skip,
        limit=limit,
        active_only=True,
        search=search,
        category=category,
        transmission=transmission,
        fuel_type=fuel_type,
        min_price=min_price,
        max_price=max_price,
        seats=seats,
        sort_by=sort_by,
        sort_order=sort_order,
    )


@router.get("/admin/all", response_model=list[CarResponse])
async def get_all_cars_for_admin(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_roles("admin", "super_admin")),
):
    car_service = CarService(db)

    return await car_service.get_cars(
        skip=skip,
        limit=limit,
        active_only=False,
    )

# Get one active car - Public
@router.get(
    "/{car_id}",
    response_model=CarResponse,
)
async def get_car(
    car_id: int,
    db: AsyncSession = Depends(get_db),
):
    service = CarService(db)
    car = await service.get_car(car_id)

    # Customers must not see deactivated cars.
    if not car.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Car not found",
        )

    return car


# Update a car - Admin only
@router.put(
    "/{car_id}",
    response_model=CarResponse,
)
async def update_car(
    car_id: int,
    car_data: CarUpdate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_roles("admin", "super_admin")),
):
    service = CarService(db)

    return await service.update_car(
        car_id=car_id,
        car_data=car_data,
    )


# Deactivate a car - Admin only
@router.delete(
    "/{car_id}",
)
async def deactivate_car(
    car_id: int,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_roles("admin", "super_admin")),
):
    service = CarService(db)

    return await service.deactivate_car(car_id)

@router.post("/{car_id}/image", response_model=CarResponse)
async def upload_car_cover_image(
    car_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_roles("admin", "super_admin")),
):
    car_service = CarService(db)

    # Check whether the car exists
    car = await car_service.get_car(car_id)

    # Upload image to Cloudinary
    image_url = await upload_car_image(file)

    # Save the returned URL in PostgreSQL
    update_data = CarUpdate(cover_image_url=image_url)

    return await car_service.update_car(car_id, update_data)