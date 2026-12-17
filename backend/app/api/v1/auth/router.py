
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_db
from app.api.v1.auth.schemas import UserCreate, UserResponse,UserLogin, TokenResponse
from app.api.v1.auth.service import AuthService
from app.api.v1.auth.dependencies import get_current_user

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
    db: AsyncSession = Depends(get_db),
):

    auth_service = AuthService(db)

    return await auth_service.login_user(user_data)

@router.get(
    "/me",
    response_model=UserResponse,
)
async def get_me(
    current_user = Depends(get_current_user),
):
    return current_user