
from sqlalchemy.ext.asyncio import AsyncSession

from fastapi import HTTPException, status

from app.api.v1.cars.repository import CarRepository
from app.api.v1.cars.schemas import CarCreate, CarUpdate


class CarService:

    def __init__(self, db: AsyncSession):
        self.db = db
        self.car_repository = CarRepository(db)

    # --------------------------------
    # Create car
    # --------------------------------
    async def create_car(self, car_data: CarCreate):

        try:
            data = car_data.model_dump()

            car = await self.car_repository.create(data)

            await self.db.commit()
            await self.db.refresh(car)

            return car

        except Exception:
            await self.db.rollback()
            raise

    # --------------------------------
    # Get car by ID
    # --------------------------------
    async def get_car(self, car_id: int):

        car = await self.car_repository.get_by_id(car_id)

        if not car:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Car not found",
            )

        return car

    # --------------------------------
    # Get all cars
    # --------------------------------
    async def get_cars(
        self,
        skip: int = 0,
        limit: int = 10,
        active_only: bool = True,
        search: str | None = None,
        category: str | None = None,
        transmission: str | None = None,
        fuel_type: str | None = None,
        min_price: float | None = None,
        max_price: float | None = None,
        seats: int | None = None,
        sort_by: str = "created_at",
        sort_order: str = "desc",
    ):

        # Pagination validation
        if skip < 0 or limit < 1 or limit > 100:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid pagination parameters",
            )

        # Price validation
        if min_price is not None and min_price < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Minimum price cannot be negative",
            )

        if max_price is not None and max_price < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Maximum price cannot be negative",
            )

        if (
            min_price is not None
            and max_price is not None
            and min_price > max_price
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Minimum price cannot exceed maximum price",
            )

        # Seat validation
        if seats is not None and not 1 <= seats <= 20:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid seat count",
            )

        # Sorting validation
        if sort_by not in {
            "created_at",
            "daily_rate",
            "year",
            "brand",
        }:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid sorting field",
            )

        if sort_order not in {"asc", "desc"}:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid sorting order",
            )

        return await self.car_repository.get_all(
            skip=skip,
            limit=limit,
            active_only=active_only,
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

    # --------------------------------
    # Update car
    # --------------------------------
    async def update_car(
        self,
        car_id: int,
        car_data: CarUpdate,
    ):

        car = await self.get_car(car_id)

        update_data = car_data.model_dump(
            exclude_unset=True
        )

        if not update_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No fields provided for update",
            )

        try:
            car = await self.car_repository.update(
                car,
                update_data,
            )

            await self.db.commit()
            await self.db.refresh(car)

            return car

        except Exception:
            await self.db.rollback()
            raise

    # --------------------------------
    # Deactivate car
    # --------------------------------
    async def deactivate_car(self, car_id: int):

        car = await self.get_car(car_id)

        try:
            await self.car_repository.deactivate(car)

            await self.db.commit()

            return {
                "message": "Car deactivated successfully"
            }

        except Exception:
            await self.db.rollback()
            raise
