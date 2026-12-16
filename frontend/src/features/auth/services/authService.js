import api from "../../../services/api";

export const registerUser = async (userData) => {
  const response = await api.post(
    "/api/v1/auth/register",
    userData
  );

  return response.data;
};