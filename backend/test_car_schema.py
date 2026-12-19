
from decimal import Decimal

from app.api.v1.cars.schemas import CarCreate


car_data = {
    "brand": "BMW",
    "model": "5 Series",
    "year": 2025,
    "category": "sedan",
    "transmission": "automatic",
    "fuel_type": "diesel",
    "seats": 5,
    "daily_rate": Decimal("5500.00"),
    "description": "Premium luxury sedan",
}

car = CarCreate(**car_data)

print(car.model_dump())

print("Car schema validation successful!")
