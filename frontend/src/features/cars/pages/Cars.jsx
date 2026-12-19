
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  X,
  CarFront,
  LayoutDashboard,
  Settings,
  LogOut,
  ChevronDown,
  Fuel,
  Users,
  Gauge,
  ArrowUpRight,
  RotateCcw,
} from "lucide-react";

import { useCars } from "../hooks/useCars";
import { useAuth } from "../../auth/hooks/useAuth";


export default function Cars() {
 const { user, logout } = useAuth();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [category, setCategory] = useState("all");
  const [transmission, setTransmission] = useState("all");
  const [fuelType, setFuelType] = useState("all");
  const [sort, setSort] = useState("default");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Debounce search to avoid an API request for every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Convert UI filter values into backend query parameters.
  const filters = {
    search: debouncedSearch,
    category: category === "all" ? "" : category,
    transmission: transmission === "all" ? "" : transmission,
    fuel_type: fuelType === "all" ? "" : fuelType,
    sort_by: sort === "default" ? "created_at" : "daily_rate",
    sort_order:
      sort === "price-low"
        ? "asc"
        : sort === "price-high"
          ? "desc"
          : "desc",
  };

  const {
    cars,
    loading,
    error,
    refetch,
  } = useCars(filters);

  // Backend already returns filtered and sorted vehicles.
  const filteredCars = cars;

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("all");
    setTransmission("all");
    setFuelType("all");
    setSort("default");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    category !== "all" ||
    transmission !== "all" ||
    fuelType !== "all" ||
    sort !== "default";

  const filterContent = (
    <div className="space-y-8">

      <FilterGroup
        title="Vehicle Category"
        value={category}
        onChange={setCategory}
        options={[
          ["all", "All Vehicles"],
          ["sedan", "Sedan"],
          ["suv", "SUV"],
          ["sports", "Sports"],
          ["luxury", "Luxury"],
        ]}
      />

      <div className="h-px bg-white/10" />

      <FilterGroup
        title="Transmission"
        value={transmission}
        onChange={setTransmission}
        options={[
          ["all", "All Transmissions"],
          ["automatic", "Automatic"],
          ["manual", "Manual"],
        ]}
      />

      <div className="h-px bg-white/10" />

      <FilterGroup
        title="Fuel Type"
        value={fuelType}
        onChange={setFuelType}
        options={[
          ["all", "All Fuel Types"],
          ["petrol", "Petrol"],
          ["diesel", "Diesel"],
          ["electric", "Electric"],
          ["hybrid", "Hybrid"],
        ]}
      />

      <div className="h-px bg-white/10" />

      <FilterGroup
        title="Sort By Price"
        value={sort}
        onChange={setSort}
        options={[
          ["default", "Recommended"],
          ["price-low", "Price: Low to High"],
          ["price-high", "Price: High to Low"],
        ]}
      />

      <button
        onClick={clearFilters}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm text-gray-300 transition hover:border-lime-400 hover:text-lime-400"
      >
        <RotateCcw size={15} />
        Reset Filters
      </button>
    </div>
  );

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#080a08] text-white">
        <div className="text-center">
          <CarFront size={40} className="mx-auto mb-4 text-lime-400" />
          <p className="text-gray-400">Loading VELOX collection...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#080a08] text-white">
        <CarFront size={42} className="text-lime-400" />
        <p>{error}</p>
        <button
          onClick={refetch}
          className="rounded-xl bg-lime-400 px-6 py-3 font-semibold text-black"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080a08] text-white">

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#080a08]/95 px-5 py-4 backdrop-blur-xl lg:hidden">
        <Link to="/" className="text-xl font-bold tracking-[0.2em]">
          VELOX<span className="text-lime-400">.</span>
        </Link>

        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm"
        >
          <SlidersHorizontal size={16} />
          Filters
        </button>
      </header>

      <div className="flex">

        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-[280px] shrink-0 flex-col border-r border-white/10 bg-[#0b0d0b] px-6 py-8 lg:flex">

          <Link to="/" className="mb-12 text-2xl font-bold tracking-[0.25em]">
            VELOX<span className="text-lime-400">.</span>
          </Link>

          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-gray-500">
            Workspace
          </p>

          <nav className="mb-10 space-y-2">
            <SidebarLink
              to="/"
              icon={<LayoutDashboard size={18} />}
              label="Home"
            />

            <SidebarLink
              to="/cars"
              icon={<CarFront size={18} />}
              label="Explore Vehicles"
              active
            />

            {user && (
              <SidebarLink
                to={
                  user.role === "admin" || user.role === "super_admin"
                    ? "/admin"
                    : "/dashboard"
                }
                icon={<Settings size={18} />}
                label="Dashboard"
              />
            )}
          </nav>

          <div className="mb-5 flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gray-500">
              Refine Search
            </p>

            <SlidersHorizontal size={15} className="text-lime-400" />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            {filterContent}
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            {user ? (
              <button
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white"
              >
                <LogOut size={18} />
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="flex w-full items-center justify-center rounded-xl bg-lime-400 py-3 text-sm font-bold text-black transition hover:bg-lime-300"
              >
                Sign In
              </Link>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-5 py-8 md:px-10 lg:px-12 lg:py-12">

          {/* Top Bar */}
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-lime-400">
                VELOX / COLLECTION
              </p>

              <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
                Find Your Perfect Drive<span className="text-lime-400">.</span>
              </h1>

              <p className="mt-3 text-sm text-gray-500">
                Exceptional vehicles. Unforgettable journeys.
              </p>
            </div>

            <Link
              to={user ? (user.role === "customer" ? "/dashboard" : "/admin") : "/login"}
              className="hidden items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300 transition hover:border-lime-400/40 hover:text-lime-400 md:flex"
            >
              {user ? "My Account" : "Sign In"}
              <ArrowUpRight size={16} />
            </Link>
          </div>

          {/* Search Bar */}
          <div className="mb-8 flex flex-col gap-4 md:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-2xl border border-white/10 bg-[#101310] px-5 transition focus-within:border-lime-400/50">
              <Search size={19} className="shrink-0 text-gray-500" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by brand or model..."
                className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-gray-600"
              />

              {search && (
                <button onClick={() => setSearch("")}>
                  <X size={17} className="text-gray-500 hover:text-white" />
                </button>
              )}
            </div>

            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 px-6 py-4 text-sm text-gray-300 lg:hidden"
            >
              <SlidersHorizontal size={17} />
              Filters
            </button>
          </div>

          {/* Collection Summary */}
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-sm text-gray-500">Available collection</p>

              <h2 className="mt-1 text-2xl font-semibold">
                Premium Fleet
              </h2>
            </div>

            <div className="text-sm text-gray-400">
              <span className="text-2xl font-bold text-lime-400">
                {filteredCars.length}
              </span>{" "}
              vehicles found
            </div>
          </div>

          {/* Active Filters */}
          {hasActiveFilters && (
            <div className="mb-7 flex flex-wrap items-center gap-3">
              <span className="text-xs text-gray-500">Active filters:</span>

              {search && <FilterTag label={`Search: ${search}`} />}
              {category !== "all" && <FilterTag label={category} />}
              {transmission !== "all" && <FilterTag label={transmission} />}
              {fuelType !== "all" && <FilterTag label={fuelType} />}
              {sort !== "default" && <FilterTag label="Price sorted" />}

              <button
                onClick={clearFilters}
                className="text-xs text-lime-400 hover:text-lime-300"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Car Grid */}
          {filteredCars.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#101310] px-6 py-24 text-center">
              <CarFront size={42} className="mx-auto mb-5 text-gray-600" />

              <h2 className="text-xl font-semibold">
                No vehicles found
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Try changing your search or filters.
              </p>

              <button
                onClick={clearFilters}
                className="mt-6 rounded-xl bg-lime-400 px-6 py-3 text-sm font-semibold text-black"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredCars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )}

          <footer className="mt-16 border-t border-white/10 py-7 text-center text-xs text-gray-600">
            © {new Date().getFullYear()} VELOX. Premium mobility, elevated.
          </footer>
        </main>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <div className="absolute right-0 top-0 h-full w-[min(88%,380px)] overflow-y-auto border-l border-white/10 bg-[#0b0d0b] p-6 shadow-2xl">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Filters</h2>

              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg border border-white/10 p-2"
              >
                <X size={19} />
              </button>
            </div>

            {filterContent}

            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-xl bg-lime-400 py-4 font-bold text-black"
            >
              Show {filteredCars.length} Vehicles
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


// Reusable sidebar navigation
function SidebarLink({ to, icon, label, active = false }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
        active
          ? "bg-lime-400/10 font-semibold text-lime-400"
          : "text-gray-400 hover:bg-white/5 hover:text-white"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}


// Reusable filter group
function FilterGroup({ title, value, onChange, options }) {
  return (
    <div>
      <label className="mb-3 block text-xs font-semibold text-gray-300">
        {title}
      </label>

      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl border border-white/10 bg-[#111511] px-4 py-3 pr-10 text-sm text-gray-300 outline-none transition focus:border-lime-400/50"
        >
          {options.map(([optionValue, optionLabel]) => (
            <option
              key={optionValue}
              value={optionValue}
              className="bg-[#111511]"
            >
              {optionLabel}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
        />
      </div>
    </div>
  );
}


// Reusable car card
function CarCard({ car }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101310] transition duration-300 hover:-translate-y-1 hover:border-lime-400/40">

      <div className="relative h-56 overflow-hidden bg-[#171b17]">
        {car.cover_image_url ? (
          <img
            src={car.cover_image_url}
            alt={`${car.brand} ${car.model}`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="grid h-full place-items-center text-gray-600">
            <CarFront size={48} />
          </div>
        )}

        <span className="absolute left-4 top-4 rounded-lg border border-white/10 bg-black/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-lime-400 backdrop-blur-md">
          {car.category}
        </span>

        <span className="absolute right-4 top-4 rounded-lg bg-black/60 px-3 py-1.5 text-[10px] uppercase tracking-wider text-white backdrop-blur-md">
          {car.year}
        </span>
      </div>

      <div className="p-5">
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
            {car.brand}
          </p>

          <h3 className="mt-1 text-xl font-semibold tracking-tight">
            {car.model}
          </h3>
        </div>

        <div className="grid grid-cols-3 gap-2 border-y border-white/10 py-4">
          <Spec icon={<Gauge size={15} />} value={car.transmission} />
          <Spec icon={<Fuel size={15} />} value={car.fuel_type} />
          <Spec icon={<Users size={15} />} value={`${car.seats} Seats`} />
        </div>

        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-gray-500">Starting from</p>

            <p className="mt-1 text-2xl font-bold text-lime-400">
              ₹{Number(car.daily_rate).toLocaleString("en-IN")}
              <span className="text-xs font-normal text-gray-500"> / day</span>
            </p>
          </div>

          <Link
            to={`/cars/${car.id}`}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-lime-400 px-4 py-3 text-xs font-bold text-black transition hover:bg-lime-300"
          >
            View Details
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}


// Car specification
function Spec({ icon, value }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 text-center">
      <span className="text-lime-400">{icon}</span>
      <span className="truncate text-[10px] capitalize text-gray-400 sm:text-xs">
        {value}
      </span>
    </div>
  );
}


// Active filter label
function FilterTag({ label }) {
  return (
    <span className="rounded-full border border-lime-400/20 bg-lime-400/5 px-3 py-1.5 text-xs capitalize text-lime-400">
      {label}
    </span>
  );
}
