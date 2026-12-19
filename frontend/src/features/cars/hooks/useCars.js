
import { useCallback, useEffect, useState } from "react";
import { getCars } from "../services/carService";

export function useCars(filters = {}) {
  const {
    search = "",
    category = "",
    transmission = "",
    fuel_type = "",
    min_price,
    max_price,
    seats,
    sort_by = "created_at",
    sort_order = "desc",
  } = filters;

  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchCars() {
      try {
        setLoading(true);
        setError("");

        const data = await getCars({
          search,
          category,
          transmission,
          fuel_type,
          min_price,
          max_price,
          seats,
          sort_by,
          sort_order,
          skip: 0,
          limit: 100,
        });

        if (!ignore) {
          setCars(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.detail ||
            "Failed to load vehicles."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchCars();

    return () => {
      ignore = true;
    };
  }, [
    search,
    category,
    transmission,
    fuel_type,
    min_price,
    max_price,
    seats,
    sort_by,
    sort_order,
    refreshKey,
  ]);

  const refetch = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  return { cars, loading, error, refetch };
}
