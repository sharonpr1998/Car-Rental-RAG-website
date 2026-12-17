
import { useAuth } from "../hooks/useAuth";


function AdminDashboard() {

  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-[#090909] p-8 text-white md:p-16">

      <nav className="flex items-center justify-between">

        <h1 className="text-2xl font-bold tracking-[0.25em]">
          VELOX<span className="text-lime-400">.</span>
        </h1>

        <button
          onClick={logout}
          className="rounded-full border border-white/20 px-5 py-3 text-sm hover:bg-white hover:text-black"
        >
          Logout
        </button>

      </nav>

      <section className="mt-20">

        <p className="text-sm uppercase tracking-[0.3em] text-lime-400">
          Administration
        </p>

        <h1 className="mt-5 text-4xl font-bold md:text-6xl">
          Welcome, {user.full_name}
        </h1>

        <p className="mt-5 text-gray-400">
          Manage the VELOX car rental platform.
        </p>

        <div className="mt-6 inline-block rounded-full border border-lime-400/30 px-4 py-2 text-sm text-lime-400">
          Role: {user.role}
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">

          {["Manage Cars", "Manage Bookings", "Manage Customers"].map((item) => (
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

export default AdminDashboard;
