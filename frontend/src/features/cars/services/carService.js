
import api from "../../../services/api";

// Get all active cars

export const getCars = async ({
  skip = 0,
  limit = 10,
  search = "",
  category = "",
  transmission = "",
  fuel_type = "",
  min_price,
  max_price,
  seats,
  sort_by = "created_at",
  sort_order = "desc",
} = {}) => {
  const params = {
    skip,
    limit,
    sort_by,
    sort_order,
  };

  if (search.trim()) params.search = search.trim();
  if (category) params.category = category;
  if (transmission) params.transmission = transmission;
  if (fuel_type) params.fuel_type = fuel_type;

  if (min_price !== undefined && min_price !== "") {
    params.min_price = min_price;
  }

  if (max_price !== undefined && max_price !== "") {
    params.max_price = max_price;
  }

  if (seats !== undefined && seats !== "") {
    params.seats = seats;
  }

  const response = await api.get("/api/v1/cars", {
    params,
  });

  return response.data;
};


// Get a single car
export const getCar = async (carId) => {
  const response = await api.get(`/api/v1/cars/${carId}`);
  return response.data;
};

// Create a car (Admin)
export const createCar = async (carData) => {
  const response = await api.post("/api/v1/cars", carData);
  return response.data;
};

// Update a car (Admin)
export const updateCar = async (carId, carData) => {
  const response = await api.put(
    `/api/v1/cars/${carId}`,
    carData
  );

  return response.data;
};

// Deactivate a car (Admin)
export const deactivateCar = async (carId) => {
  const response = await api.delete(`/api/v1/cars/${carId}`);
  return response.data;
};


export const getAllCarsForAdmin = async (skip = 0, limit = 100) => {
  const response = await api.get("/api/v1/cars/admin/all", {
    params: { skip, limit },
  });

  return response.data;
};



export const uploadCarImage = async (carId, imageFile) => {
  const formData = new FormData();

  formData.append("file", imageFile);

  const response = await api.post(
    `/api/v1/cars/${carId}/image`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};
