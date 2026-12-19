
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    Numeric,
    CheckConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.database import Base


class Car(Base):
    __tablename__ = "cars"

    __table_args__ = (
        CheckConstraint(
            "category IN ('sedan', 'suv', 'sports', 'luxury')",
            name="check_car_category",
        ),
        CheckConstraint(
            "transmission IN ('automatic', 'manual')",
            name="check_car_transmission",
        ),
        CheckConstraint(
            "fuel_type IN ('petrol', 'diesel', 'electric', 'hybrid')",
            name="check_car_fuel_type",
        ),
        CheckConstraint(
            "seats BETWEEN 1 AND 20",
            name="check_car_seats",
        ),
        CheckConstraint(
            "daily_rate > 0",
            name="check_car_daily_rate",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    brand: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    model: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    year: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    category: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        index=True,
    )

    transmission: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    fuel_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    seats: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    daily_rate: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    cover_image_url: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
