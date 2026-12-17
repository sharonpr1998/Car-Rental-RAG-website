
import { useState } from "react";

import { AuthContext } from "./AuthContext";

import {
  loginUser,
  getCurrentUser,
} from "../services/authService";

import { setAccessToken } from "../../../services/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = async (credentials) => {
    setLoading(true);

    try {
      const tokenData = await loginUser(credentials);

      setAccessToken(tokenData.access_token);

      const currentUser = await getCurrentUser();

      setUser(currentUser);

      return currentUser;
    } catch (error) {
      setAccessToken(null);
      setUser(null);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAccessToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
