
import api from "../../../services/api";

export const registerUser = async (userData) => {
  const response = await api.post(
    "/api/v1/auth/register",
    userData
  );

  return response.data;
};

export const loginUser = async (userData) => {
  const response = await api.post(
    "/api/v1/auth/login",
    userData
  );

  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get(
    "/api/v1/auth/me"
  );

  return response.data;
};

export const refreshSession = async () => {
  const response = await api.post(
    "/api/v1/auth/refresh"
  );

  return response.data;
};

export const logoutUser = async () => {
  await api.post("/api/v1/auth/logout");
};
