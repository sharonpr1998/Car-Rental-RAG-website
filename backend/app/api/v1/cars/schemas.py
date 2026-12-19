
from decimal import Decimal
from typing import Literal
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


CarCategory = Literal[
    "sedan",
    "suv",
    "sports",
    "luxury",
]

CarTransmission = Literal[
    "automatic",
    "manual",
]

CarFuelType = Literal[
    "petrol",
    "diesel",
    "electric",
    "hybrid",
]


class CarCreate(BaseModel):

    brand: str = Field(
        min_length=2,
        max_length=100,
    )

    model: str = Field(
        min_length=1,
        max_length=100,
    )

    year: int = Field(
        ge=1950,
        le=2100,
    )

    category: CarCategory

    transmission: CarTransmission

    fuel_type: CarFuelType

    seats: int = Field(
        ge=1,
        le=20,
    )

    daily_rate: Decimal = Field(
        gt=0,
        max_digits=10,
        decimal_places=2,
    )

    description: str | None = Field(
        default=None,
        max_length=2000,
    )

    cover_image_url: str | None = Field(
        default=None,
        max_length=500,
    )

class CarUpdate(BaseModel):

    brand: str | None = Field(
        default=None,
        min_length=2,
        max_length=100,
    )

    model: str | None = Field(
        default=None,
        min_length=1,
        max_length=100,
    )

    year: int | None = Field(
        default=None,
        ge=1950,
        le=2100,
    )

    category: CarCategory | None = None

    transmission: CarTransmission | None = None

    fuel_type: CarFuelType | None = None

    seats: int | None = Field(
        default=None,
        ge=1,
        le=20,
    )

    daily_rate: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=10,
        decimal_places=2,
    )

    description: str | None = Field(
        default=None,
        max_length=2000,
    )

    cover_image_url: str | None = Field(
        default=None,
        max_length=500,
    )



class CarResponse(BaseModel):

    id: int
    brand: str
    model: str
    year: int

    category: CarCategory
    transmission: CarTransmission
    fuel_type: CarFuelType

    seats: int
    daily_rate: Decimal

    description: str | None
    cover_image_url: str | None

    is_active: bool

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )
