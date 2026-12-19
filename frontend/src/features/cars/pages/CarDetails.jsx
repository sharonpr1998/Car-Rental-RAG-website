
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CarFront,
  Fuel,
  Gauge,
  Users,
  Settings2,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import { useCar } from "../hooks/useCar";
import { useAuth } from "../../auth/hooks/useAuth";

export default function CarDetails() {
  const { carId } = useParams();
  const { car, loading, error } = useCar(carId);
  const { user } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#080a08] text-white">
        <div className="text-center">
          <CarFront size={42} className="mx-auto mb-4 text-lime-400" />
          <p className="text-gray-400">Loading vehicle details...</p>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#080a08] px-6 text-center text-white">
        <CarFront size={45} className="text-gray-500" />

        <h1 className="text-2xl font-semibold">
          Vehicle not found
        </h1>

        <p className="text-gray-400">
          This vehicle may no longer be available.
        </p>

        <Link
          to="/cars"
          className="rounded-xl bg-lime-400 px-6 py-3 font-semibold text-black"
        >
          Back to Collection
        </Link>
      </div>
    );
  }

  const specifications = [
    {
      label: "Category",
      value: car.category,
      icon: CarFront,
    },
    {
      label: "Transmission",
      value: car.transmission,
      icon: Settings2,
    },
    {
      label: "Fuel Type",
      value: car.fuel_type,
      icon: Fuel,
    },
    {
      label: "Seating Capacity",
      value: `${car.seats} Passengers`,
      icon: Users,
    },
    {
      label: "Model Year",
      value: car.year,
      icon: CalendarDays,
    },
  ];

  return (
    <main className="min-h-screen bg-[#080a08] text-white">

      {/* Navigation */}
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <Link
            to="/"
            className="text-2xl font-bold tracking-[0.25em]"
          >
            VELOX<span className="text-lime-400">.</span>
          </Link>

          <Link
            to="/cars"
            className="flex items-center gap-2 text-sm text-gray-400 transition hover:text-lime-400"
          >
            <ArrowLeft size={17} />
            Back to Collection
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10 md:py-14">

        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-xs uppercase tracking-widest text-gray-500">
          <Link to="/cars" className="hover:text-lime-400">
            Collection
          </Link>
          <span>/</span>
          <span className="text-lime-400">
            {car.brand} {car.model}
          </span>
        </div>

        {/* Main Layout */}
        <div className="grid gap-10 lg:grid-cols-[1.6fr_0.9fr]">

          {/* Left: Vehicle information */}
          <section>

            {/* Vehicle Image */}
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#111511]">
              {car.cover_image_url ? (
                <img
                  src={car.cover_image_url}
                  alt={`${car.brand} ${car.model}`}
                  className="h-[300px] w-full object-cover sm:h-[430px]"
                />
              ) : (
                <div className="grid h-[300px] place-items-center text-gray-600 sm:h-[430px]">
                  <CarFront size={80} strokeWidth={1} />
                </div>
              )}

              <div className="absolute left-5 top-5 rounded-full border border-white/10 bg-black/60 px-4 py-2 text-xs uppercase tracking-widest text-lime-400 backdrop-blur-md">
                {car.category}
              </div>
            </div>

            {/* Vehicle Title */}
            <div className="mt-9">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-lime-400">
                {car.brand}
              </p>

              <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-6xl">
                {car.model}
              </h1>

              <p className="mt-4 text-gray-500">
                Model year {car.year} · Premium vehicle collection
              </p>
            </div>

            {/* Description */}
            <div className="mt-12 border-t border-white/10 pt-8">
              <h2 className="text-xl font-semibold">
                About This Vehicle
              </h2>

              <p className="mt-4 whitespace-pre-line leading-8 text-gray-400">
                {car.description || "Detailed vehicle information will be available soon."}
              </p>
            </div>

            {/* Specifications */}
            <div className="mt-12 border-t border-white/10 pt-8">
              <h2 className="text-xl font-semibold">
                Vehicle Specifications
              </h2>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {specifications.map((spec) => {
                  const Icon = spec.icon;

                  return (
                    <div
                      key={spec.label}
                      className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#101310] p-5"
                    >
                      <div className="rounded-xl bg-lime-400/10 p-3 text-lime-400">
                        <Icon size={21} />
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          {spec.label}
                        </p>

                        <p className="mt-1 font-medium capitalize">
                          {spec.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Right: Pricing card */}
          <aside>
            <div className="sticky top-8 rounded-3xl border border-white/10 bg-[#101310] p-7 md:p-8">

              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gray-500">
                Rental Information
              </p>

              <h2 className="mt-4 text-2xl font-semibold">
                Your next journey starts here.
              </h2>

              <div className="my-8 border-y border-white/10 py-7">
                <p className="text-sm text-gray-500">
                  Daily rental price
                </p>

                <p className="mt-2 text-4xl font-bold text-lime-400">
                  ₹{Number(car.daily_rate).toLocaleString("en-IN")}
                  <span className="text-sm font-normal text-gray-500">
                    {" "}/ day
                  </span>
                </p>
              </div>

              <div className="space-y-4">
                <InfoRow
                  icon={CheckCircle2}
                  label="Vehicle status"
                  value="Available for viewing"
                />

                <InfoRow
                  icon={ShieldCheck}
                  label="Collection"
                  value="VELOX Premium Fleet"
                />

                <InfoRow
                  icon={Gauge}
                  label="Transmission"
                  value={car.transmission}
                />
              </div>

              <div className="mt-8 rounded-2xl border border-lime-400/20 bg-lime-400/5 p-5">
                <p className="text-sm font-semibold text-lime-400">
                  Ready to drive?
                </p>

                <p className="mt-2 text-xs leading-6 text-gray-400">
                  Booking and availability selection will be available in our next development phase.
                </p>
              </div>

              {!user && (
                <Link
                  to="/login"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 py-4 font-bold text-black transition hover:bg-lime-300"
                >
                  Sign In to Continue
                  <ArrowUpRight size={18} />
                </Link>
              )}

              <p className="mt-5 text-center text-xs text-gray-600">
                VELOX · Premium Mobility Experience
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}


function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 text-gray-400">
        <Icon size={17} className="text-lime-400" />
        <span className="text-sm">{label}</span>
      </div>

      <span className="text-right text-sm capitalize text-white">
        {value}
      </span>
    </div>
  );
}
