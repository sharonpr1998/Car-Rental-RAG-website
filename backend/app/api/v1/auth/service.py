
from sqlalchemy.exc import IntegrityError
from datetime import datetime, timedelta, timezone
from app.core.config import settings

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.auth.repository import UserRepository
from app.api.v1.auth.schemas import UserCreate, UserLogin
from app.utils.security import (
    hash_password,
    verify_password,
    create_access_token,
    generate_refresh_token,
    hash_refresh_token
)
from app.models.user import User
from app.utils.security import decode_access_token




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

        try:
            # Generate access token
            access_token = create_access_token({
                "sub": str(user.id),
                "role": user.role,
            })

            # Create and store refresh session
            refresh_token = await self.create_refresh_session(user.id)

            # Commit refresh session to database
            await self.db.commit()

            return {
                "access_token": access_token,
                "refresh_token": refresh_token,
                "token_type": "bearer",
            }

        except Exception:
            await self.db.rollback()
            raise

    async def create_refresh_session(self, user_id: int) -> str:

        # Generate original refresh token
        refresh_token = generate_refresh_token()

        # Hash token before storing
        token_hash = hash_refresh_token(refresh_token)

        # Set expiration
        expires_at = datetime.now(timezone.utc) + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )

        # Save hashed token
        await self.user_repository.create_refresh_token(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=expires_at,
        )

        return refresh_token
    
    async def refresh_access_token(self, refresh_token: str):

        # 1. Hash the incoming refresh token
        token_hash = hash_refresh_token(refresh_token)

        # 2. Find the token in the database
        stored_token = (
            await self.user_repository.get_refresh_token_by_hash(
                token_hash
            )
        )

        # 3. Validate token existence and revocation
        if not stored_token or stored_token.revoked_at is not None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
            )

        # 4. Check expiration
        now = datetime.now(timezone.utc)

        if stored_token.expires_at <= now:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token has expired",
            )

        try:
            # 5. Find the associated user
            user = await self.user_repository.get_by_id(
                stored_token.user_id
            )

            if not user or not user.is_active:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="User account is unavailable",
                )

            # 6. Revoke old refresh token
            stored_token.revoked_at = now

            # 7. Generate new refresh token
            new_refresh_token = await self.create_refresh_session(
                user.id
            )

            # 8. Generate new access token
            new_access_token = create_access_token({
                "sub": str(user.id),
                "role": user.role,
            })

            # 9. Commit rotation
            await self.db.commit()

            return {
                "access_token": new_access_token,
                "refresh_token": new_refresh_token,
                "token_type": "bearer",
            }

        except Exception:
            await self.db.rollback()
            raise
    
    async def logout_user(self, refresh_token: str | None):

        if not refresh_token:
            return

        token_hash = hash_refresh_token(refresh_token)

        stored_token = (
            await self.user_repository.get_refresh_token_by_hash(
                token_hash
            )
        )

        if stored_token and stored_token.revoked_at is None:
            stored_token.revoked_at = datetime.now(timezone.utc)

            await self.db.commit()


