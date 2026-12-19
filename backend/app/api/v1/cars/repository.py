
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.car import Car


class CarRepository:

    def __init__(self, db: AsyncSession):
        self.db = db

    # Create car
    async def create(self, car_data: dict):

        car = Car(**car_data)

        self.db.add(car)

        await self.db.flush()

        return car

    # Get car by ID
    async def get_by_id(self, car_id: int):

        query = select(Car).where(
            Car.id == car_id
        )

        result = await self.db.execute(query)

        return result.scalar_one_or_none()

    # Get all cars
 
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.car import Car


class CarRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, car_data: dict):
        car = Car(**car_data)
        self.db.add(car)
        await self.db.flush()
        return car

    async def get_by_id(self, car_id: int):
        query = select(Car).where(Car.id == car_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def get_all(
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
        query = select(Car)

        if active_only:
            query = query.where(Car.is_active.is_(True))

        if search:
            search_term = f"%{search.strip()}%"
            query = query.where(
                or_(
                    Car.brand.ilike(search_term),
                    Car.model.ilike(search_term),
                )
            )

        if category:
            query = query.where(Car.category == category)

        if transmission:
            query = query.where(Car.transmission == transmission)

        if fuel_type:
            query = query.where(Car.fuel_type == fuel_type)

        if min_price is not None:
            query = query.where(Car.daily_rate >= min_price)

        if max_price is not None:
            query = query.where(Car.daily_rate <= max_price)

        if seats is not None:
            query = query.where(Car.seats == seats)

        sort_columns = {
            "created_at": Car.created_at,
            "daily_rate": Car.daily_rate,
            "year": Car.year,
            "brand": Car.brand,
        }

        sort_column = sort_columns.get(sort_by, Car.created_at)

        if sort_order == "asc":
            query = query.order_by(sort_column.asc())
        else:
            query = query.order_by(sort_column.desc())

        query = query.offset(skip).limit(limit)

        result = await self.db.execute(query)

        return result.scalars().all()

    async def update(self, car: Car, update_data: dict):
        for field, value in update_data.items():
            setattr(car, field, value)

        await self.db.flush()
        return car

    async def deactivate(self, car: Car):
        car.is_active = False
        await self.db.flush()
        return car


    # Update car
    async def update(self, car: Car, update_data: dict):

        for field, value in update_data.items():
            setattr(car, field, value)

        await self.db.flush()

        return car

    # Deactivate car
    async def deactivate(self, car: Car):

        car.is_active = False

        await self.db.flush()

        return car
