
from sqlalchemy.exc import IntegrityError

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.auth.repository import UserRepository
from app.api.v1.auth.schemas import UserCreate
from app.utils.security import hash_password


class AuthService:

    def __init__(self, db: AsyncSession):
        self.db = db
        self.user_repository = UserRepository(db)

    async def register_user(self, user_data: UserCreate):

        email = str(user_data.email).strip().lower()

        # Check existing user
        existing_user = await self.user_repository.get_by_email(
            email
        )

        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already registered",
            )

        # Hash password
        hashed_password = hash_password(
            user_data.password
        )

        # Prepare user data
        new_user_data = {
            "full_name": user_data.full_name.strip(),
            "email": email,
            "hashed_password": hashed_password,
            "role": "customer",
        }

        try:
            # Create user
            user = await self.user_repository.create(
                new_user_data
            )

            await self.db.commit()

            await self.db.refresh(user)

            return user

        except IntegrityError:

            await self.db.rollback()

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already registered",
            )

        except Exception:

            await self.db.rollback()

            raise
