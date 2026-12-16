
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import RegisterForm from "../components/RegisterForm";

function Register() {

  return (
    <main className="min-h-screen bg-[#090909] text-white">

      <nav className="flex items-center justify-between px-8 py-7 md:px-16">

        <Link to="/" className="text-2xl font-bold tracking-[0.25em]">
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
            Join VELOX
          </p>

          <h1 className="text-5xl font-bold leading-tight md:text-7xl">
            Your journey
            <br />
            <span className="text-gray-500">
              starts here.
            </span>
          </h1>

          <p className="mt-7 max-w-md leading-8 text-gray-400">
            Create your VELOX account and discover an
            exceptional collection of premium vehicles.
          </p>

        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-10">

          <h2 className="text-3xl font-semibold">
            Create Account
          </h2>

          <p className="mb-8 mt-2 text-sm text-gray-500">
            Enter your details to get started.
          </p>

          <RegisterForm />

        </div>

      </section>

    </main>
  );
}

export default Register;
