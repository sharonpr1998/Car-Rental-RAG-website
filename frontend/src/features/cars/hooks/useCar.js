
import { useEffect, useState } from "react";
import { getCar } from "../services/carService";

export function useCar(carId) {
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchCar = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getCar(carId);

        if (!ignore) {
          setCar(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.detail || "Failed to load vehicle."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchCar();

    return () => {
      ignore = true;
    };
  }, [carId]);

  return { car, loading, error };
}
