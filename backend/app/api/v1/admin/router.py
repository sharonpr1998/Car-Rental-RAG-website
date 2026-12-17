
from fastapi import APIRouter, Depends

from app.models.user import User
from app.api.v1.auth.dependencies import require_roles


router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
)


@router.get("/dashboard")
async def admin_dashboard(
    current_user: User = Depends(
        require_roles("admin", "super_admin")
    ),
):

    return {
        "message": "Welcome to VELOX Admin Dashboard",
        "admin": current_user.full_name,
        "role": current_user.role,
    }
