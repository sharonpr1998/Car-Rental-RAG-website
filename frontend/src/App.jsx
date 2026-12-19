
import { Routes, Route, Link } from "react-router-dom";

import { useAuth } from "./features/auth/hooks/useAuth";

import Register from "./features/auth/pages/Register";
import Login from "./features/auth/pages/Login";
import Dashboard from "./features/auth/pages/Dashboard";
import AdminDashboard from "./features/auth/pages/AdminDashboard";

import Cars from "./features/cars/pages/Cars";
import CarDetails from "./features/cars/pages/CarDetails";
import AdminCars from "./features/cars/pages/AdminCars";
import AddCar from "./features/cars/pages/AddCar";
import EditCar from "./features/cars/pages/EditCar";

import ProtectedRoute from "./components/common/ProtectedRoute";

function Home() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-[#090909] text-white">
      <nav className="flex items-center justify-between px-8 py-7 md:px-16">
        <Link to="/" className="text-2xl font-bold tracking-[0.25em]">
          VELOX<span className="text-lime-400">.</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            to="/cars"
            className="text-sm text-gray-300 hover:text-lime-400"
          >
            Explore Cars
          </Link>

          {user ? (
            <>
              <Link
                to={
                  user.role === "admin" || user.role === "super_admin"
                    ? "/admin"
                    : "/dashboard"
                }
                className="text-sm text-gray-300 hover:text-lime-400"
              >
                My Dashboard
              </Link>

              <button
                onClick={logout}
                className="rounded-full border border-white/20 px-5 py-3 text-sm hover:border-lime-400"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="text-sm text-gray-300 hover:text-lime-400"
              >
                Register
              </Link>

              <Link
                to="/login"
                className="rounded-full bg-lime-400 px-6 py-3 text-sm font-semibold text-black hover:bg-lime-300"
              >
                Sign In
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="flex min-h-[75vh] flex-col justify-center px-8 md:px-16">
        <p className="mb-6 text-sm uppercase tracking-[0.4em] text-lime-400">
          Premium Car Rental Experience
        </p>

        <h1 className="text-5xl font-bold leading-tight md:text-8xl">
          Drive Beyond
          <br />
          <span className="text-gray-500">Ordinary.</span>
        </h1>

        <p className="mt-8 max-w-xl text-lg leading-8 text-gray-400">
          Discover exceptional cars. Experience ultimate comfort.
          Make every journey unforgettable.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/cars"
            className="inline-block rounded-full bg-lime-400 px-8 py-4 font-semibold text-black hover:bg-lime-300"
          >
            Explore Our Fleet
          </Link>

          {!user && (
            <Link
              to="/register"
              className="inline-block rounded-full border border-white/20 px-8 py-4 font-semibold text-white hover:border-lime-400"
            >
              Create Your Account
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Public car routes */}
      <Route path="/cars" element={<Cars />} />
      <Route path="/cars/:carId" element={<CarDetails />} />

      {/* Customer protected routes */}
      <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>

      {/* Admin protected routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]} />
        }
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/cars" element={<AdminCars />} />
        <Route path="/admin/cars/new" element={<AddCar />} />
        <Route path="/admin/cars/:carId/edit" element={<EditCar />} />
      </Route>
    </Routes>
  );
}

export default App;
