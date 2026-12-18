
from fastapi import APIRouter, Depends, status, Response,HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_db
from app.api.v1.auth.schemas import (
    UserCreate,
    UserResponse,
    UserLogin,
    TokenResponse,
)
from app.api.v1.auth.service import AuthService
from app.api.v1.auth.dependencies import get_current_user
from app.core.config import settings
from fastapi import Cookie


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db),
):
    auth_service = AuthService(db)

    user = await auth_service.register_user(user_data)

    return user


@router.post(
    "/login",
    response_model=TokenResponse,
)
async def login(
    user_data: UserLogin,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    auth_service = AuthService(db)

    result = await auth_service.login_user(user_data)

    # Set refresh token in HttpOnly cookie
    response.set_cookie(
        key="refresh_token",
        value=result["refresh_token"],
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/api/v1/auth",
    )

    # Return only access token in JSON
    return {
        "access_token": result["access_token"],
        "token_type": result["token_type"],
    }

@router.post(
    "/refresh",
    response_model=TokenResponse,
)
async def refresh(
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    db: AsyncSession = Depends(get_db),
):
    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token is missing",
        )

    auth_service = AuthService(db)

    result = await auth_service.refresh_access_token(
        refresh_token
    )

    # Replace the old refresh cookie
    response.set_cookie(
        key="refresh_token",
        value=result["refresh_token"],
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/api/v1/auth",
    )

    return {
        "access_token": result["access_token"],
        "token_type": result["token_type"],
    }

@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    db: AsyncSession = Depends(get_db),
):
    auth_service = AuthService(db)

    await auth_service.logout_user(refresh_token)

    # Delete browser cookie
    response.delete_cookie(
        key="refresh_token",
        path="/api/v1/auth",
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
    )

    response.status_code = status.HTTP_204_NO_CONTENT

    return response


@router.get(
    "/me",
    response_model=UserResponse,
)
async def get_me(
    current_user=Depends(get_current_user),
):
    return current_user
