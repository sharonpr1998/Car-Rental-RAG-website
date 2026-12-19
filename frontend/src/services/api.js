
import axios from "axios";

// --------------------------------------
// Token management
// --------------------------------------

let accessToken = null;
let refreshPromise = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

// --------------------------------------
// Axios instance
// --------------------------------------

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  withCredentials: true,

  headers: {
    "Content-Type": "application/json",
  },
});

// --------------------------------------
// Request interceptor
// Attach access token
// --------------------------------------

api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// --------------------------------------
// Response interceptor
// Handle expired access tokens
// --------------------------------------

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url || "";

    // Do not refresh for authentication endpoints
    const excludedEndpoints = [
      "/auth/login",
      "/auth/register",
      "/auth/refresh",
      "/auth/logout",
    ];

    const isAuthEndpoint = excludedEndpoints.some(
      (endpoint) => requestUrl.includes(endpoint)
    );

    // Only handle 401 errors
    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      isAuthEndpoint
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Share one refresh request across concurrent failures
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${import.meta.env.VITE_API_URL}/api/v1/auth/refresh`,
            {},
            {
              withCredentials: true,
              timeout: 10000,
            }
          )
          .then((response) => {
            const newAccessToken = response.data.access_token;

            if (!newAccessToken) {
              throw new Error(
                "Refresh response does not contain access_token"
              );
            }

            setAccessToken(newAccessToken);

            return newAccessToken;
          })
          .catch((refreshError) => {
            setAccessToken(null);

            window.dispatchEvent(
              new Event("auth:session-expired")
            );

            throw refreshError;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      // Retry original request with new token
      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api(originalRequest);

    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export default api;
