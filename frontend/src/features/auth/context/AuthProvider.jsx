
import { useEffect, useState } from "react";

import { AuthContext } from "./AuthContext";

import {
  loginUser,
  getCurrentUser,
  refreshSession,
  logoutUser,
} from "../services/authService";

import { setAccessToken } from "../../../services/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore existing session
  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      try {
        const tokenData = await refreshSession();

        if (!mounted) return;

        setAccessToken(tokenData.access_token);

        const currentUser = await getCurrentUser();

        if (!mounted) return;

        setUser(currentUser);
      } catch (error) {
        if (!mounted) return;

        setAccessToken(null);
        setUser(null);

        console.error("Session restoration failed:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    const handleSessionExpired = () => {
      setAccessToken(null);
      setUser(null);
    };

    window.addEventListener(
      "auth:session-expired",
      handleSessionExpired
    );

    restoreSession();

    return () => {
      mounted = false;

      window.removeEventListener(
        "auth:session-expired",
        handleSessionExpired
      );
    };
  }, []);

  // Login
  const login = async (credentials) => {
    const tokenData = await loginUser(credentials);

    setAccessToken(tokenData.access_token);

    try {
      const currentUser = await getCurrentUser();

      setUser(currentUser);

      return currentUser;
    } catch (error) {
      setAccessToken(null);
      setUser(null);
      throw error;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: Boolean(user),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
