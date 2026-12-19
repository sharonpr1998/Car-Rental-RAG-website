
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CarFront,
  Search,
  Plus,
  Pencil,
  Power,
} from "lucide-react";

import { getAllCarsForAdmin, deactivateCar } from "../services/carService";

function AdminCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchCars = useCallback(async () => {
    try {
      setError("");
      const data = await getAllCarsForAdmin();
      setCars(data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load vehicles."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadCars = async () => {
      try {
        const data = await getAllCarsForAdmin();

        if (!ignore) {
          setCars(data);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.detail || "Failed to load vehicles."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadCars();

    return () => {
      ignore = true;
    };
  }, []);

  const handleDeactivate = async (carId) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this vehicle?"
    );

    if (!confirmed) return;

    try {
      await deactivateCar(carId);
      await fetchCars();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to deactivate vehicle."
      );
    }
  };

  const filteredCars = cars.filter((car) =>
    `${car.brand} ${car.model}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeCount = cars.filter((car) => car.is_active).length;
  const inactiveCount = cars.length - activeCount;

  return (
    <main className="min-h-screen bg-[#090909] px-5 py-8 text-white md:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <Link
              to="/admin"
              className="mb-5 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-lime-400"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold md:text-4xl">
              Vehicle Management
            </h1>

            <p className="mt-2 text-gray-400">
              Manage your VELOX vehicle collection.
            </p>
          </div>

          <Link
            to="/admin/cars/new"
            className="inline-flex items-center gap-2 rounded-full bg-lime-400 px-6 py-3 font-semibold text-black transition hover:bg-lime-300"
          >
            <Plus size={18} />
            Add Vehicle
          </Link>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Vehicles"
            value={cars.length}
            icon={<CarFront size={20} />}
          />

          <StatCard
            label="Active Vehicles"
            value={activeCount}
            icon={<Power size={20} />}
          />

          <StatCard
            label="Inactive Vehicles"
            value={inactiveCount}
            icon={<Power size={20} />}
          />
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#111] p-5 md:p-7">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold">All Vehicles</h2>
              <p className="mt-1 text-sm text-gray-500">
                {filteredCars.length} vehicles found
              </p>
            </div>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vehicles..."
                className="w-full rounded-xl border border-white/10 bg-[#090909] py-3 pl-11 pr-4 text-sm outline-none focus:border-lime-400 sm:w-72"
              />
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
              {error}
              <button
                onClick={fetchCars}
                className="ml-3 underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center text-gray-400">
              Loading vehicles...
            </div>
          ) : filteredCars.length === 0 ? (
            <div className="py-16 text-center">
              <CarFront
                size={40}
                className="mx-auto mb-4 text-gray-600"
              />
              <p className="text-gray-300">No vehicles found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-4 py-4">Vehicle</th>
                    <th className="px-4 py-4">Category</th>
                    <th className="px-4 py-4">Daily Rate</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCars.map((car) => (
                    <tr
                      key={car.id}
                      className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-5">
                        <div className="flex items-center gap-4">
                          {car.cover_image_url ? (
                            <img
                              src={car.cover_image_url}
                              alt={`${car.brand} ${car.model}`}
                              className="h-14 w-20 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-20 items-center justify-center rounded-lg bg-white/5">
                              <CarFront className="text-gray-500" />
                            </div>
                          )}

                          <div>
                            <p className="font-semibold">
                              {car.brand} {car.model}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {car.year} · {car.seats} seats
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-5 capitalize text-gray-300">
                        {car.category}
                      </td>

                      <td className="px-4 py-5 font-medium">
                        ₹{Number(car.daily_rate).toLocaleString("en-IN")}
                      </td>

                      <td className="px-4 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            car.is_active
                              ? "bg-lime-400/10 text-lime-400"
                              : "bg-red-400/10 text-red-400"
                          }`}
                        >
                          {car.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-4 py-5">
                        <div className="flex items-center gap-3">
                          <Link
                            to={`/admin/cars/${car.id}/edit`}
                            title="Edit vehicle"
                            className="text-gray-400 hover:text-lime-400"
                          >
                            <Pencil size={18} />
                          </Link>

                          {car.is_active && (
                            <button
                              onClick={() => handleDeactivate(car.id)}
                              title="Deactivate vehicle"
                              className="text-gray-400 hover:text-red-400"
                            >
                              <Power size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111] p-6">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-gray-400">{label}</p>
        <span className="text-lime-400">{icon}</span>
      </div>

      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

export default AdminCars;
