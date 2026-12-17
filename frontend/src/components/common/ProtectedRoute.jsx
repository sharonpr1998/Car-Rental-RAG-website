
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../features/auth/hooks/useAuth";


function ProtectedRoute({ allowedRoles }) {

  const { user } = useAuth();

  const location = useLocation();

  // User is not authenticated
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // User does not have the required role
  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {
    if (
      user.role === "admin" ||
      user.role === "super_admin"
    ) {
      return <Navigate to="/admin" replace />;
    }

    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
