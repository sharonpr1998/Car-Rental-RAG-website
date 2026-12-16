
import api from "./api";

export const getBackendHealth = async () => {
  const response = await api.get("/health");

  return response.data;
};

export const getDatabaseHealth = async () => {
  const response = await api.get("/health/database");

  return response.data;
};
