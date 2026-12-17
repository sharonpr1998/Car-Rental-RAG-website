
from sqlalchemy.exc import IntegrityError

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.auth.repository import UserRepository
from app.api.v1.auth.schemas import UserCreate, UserLogin
from app.utils.security import (
    hash_password,
    verify_password,
    create_access_token,
)


class AuthService:

    def __init__(self, db: AsyncSession):
        self.db = db
        self.user_repository = UserRepository(db)

    async def register_user(self, user_data: UserCreate):

        email = str(user_data.email).strip().lower()

        # Check existing user
        existing_user = await self.user_repository.get_by_email(email)

        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already registered",
            )

        # Hash password
        hashed_password = hash_password(user_data.password)

        # Prepare user data
        new_user_data = {
            "full_name": user_data.full_name.strip(),
            "email": email,
            "hashed_password": hashed_password,
            "role": "customer",
        }

        try:
            # Create user
            user = await self.user_repository.create(new_user_data)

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

    async def login_user(self, user_data: UserLogin):

        email = str(user_data.email).strip().lower()

        # Find user
        user = await self.user_repository.get_by_email(email)

        # Verify credentials
        if not user or not verify_password(
            user_data.password,
            user.hashed_password,
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        # Check account status
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your account is inactive",
            )

        # Generate JWT
        access_token = create_access_token({
            "sub": str(user.id),
            "role": user.role,
        })

        return {
            "access_token": access_token,
            "token_type": "bearer",
        }
