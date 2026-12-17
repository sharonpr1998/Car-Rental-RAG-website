
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import LoginForm from "../components/LoginForm";


function Login() {

  return (
    <main className="min-h-screen bg-[#090909] text-white">

      <nav className="flex items-center justify-between px-8 py-7 md:px-16">

        <Link
          to="/"
          className="text-2xl font-bold tracking-[0.25em]"
        >
          VELOX<span className="text-lime-400">.</span>
        </Link>

        <Link
          to="/"
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

      </nav>


      <section className="mx-auto grid min-h-[80vh] max-w-6xl items-center gap-16 px-8 py-12 md:grid-cols-2">

        <div>

          <p className="mb-5 text-sm uppercase tracking-[0.4em] text-lime-400">
            Welcome Back
          </p>

          <h1 className="text-5xl font-bold leading-tight md:text-7xl">
            Your next
            <br />
            <span className="text-gray-500">
              journey awaits.
            </span>
          </h1>

          <p className="mt-7 max-w-md leading-8 text-gray-400">
            Sign in to explore your bookings and
            experience premium car rentals with VELOX.
          </p>

        </div>


        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-10">

          <h2 className="text-3xl font-semibold">
            Sign In
          </h2>

          <p className="mb-8 mt-2 text-sm text-gray-500">
            Enter your credentials to continue.
          </p>

          <LoginForm />

          <p className="mt-7 text-center text-sm text-gray-400">
            Don't have an account?{" "}

            <Link
              to="/register"
              className="font-semibold text-lime-400 hover:underline"
            >
              Create Account
            </Link>
          </p>

        </div>

      </section>

    </main>
  );

}

export default Login;
