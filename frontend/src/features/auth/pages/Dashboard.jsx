
import { Link } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";


function Dashboard() {

  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-[#090909] p-8 text-white md:p-16">

      <nav className="flex items-center justify-between">

        <Link to="/" className="text-2xl font-bold tracking-[0.25em]">
          VELOX<span className="text-lime-400">.</span>
        </Link>

        <button
          onClick={logout}
          className="rounded-full border border-white/20 px-5 py-3 text-sm hover:bg-white hover:text-black"
        >
          Logout
        </button>

      </nav>

      <section className="mt-20">

        <p className="text-sm uppercase tracking-[0.3em] text-lime-400">
          Customer Dashboard
        </p>

        <h1 className="mt-5 text-4xl font-bold md:text-6xl">
          Welcome, {user.full_name}
        </h1>

        <p className="mt-5 text-gray-400">
          Your premium driving experience starts here.
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-3">

          {["Explore Cars", "My Bookings", "My Profile"].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-8"
            >
              <h2 className="text-xl font-semibold">{item}</h2>

              <p className="mt-3 text-sm text-gray-500">
                Coming soon to VELOX.
              </p>
            </div>
          ))}

        </div>

      </section>

    </main>
  );
}

export default Dashboard;
