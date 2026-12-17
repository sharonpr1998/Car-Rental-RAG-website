
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LoaderCircle, ArrowRight } from "lucide-react";

import { useAuth } from "../hooks/useAuth";


function LoginForm() {

  const { login } = useAuth();

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

  };


  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      const user = await login(formData);

      if (user.role === "admin" || user.role === "super_admin") {
         navigate("/admin", { replace: true });
      } else {
         navigate("/dashboard", { replace: true });
      }

    } catch (error) {

      setError(
        error.response?.data?.detail ||
        "Invalid email or password."
      );

    } finally {

      setLoading(false);

    }

  };


  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Email Address
        </label>

        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="you@example.com"
          required
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-white outline-none transition focus:border-lime-400"
        />
      </div>


      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Password
        </label>

        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          minLength={8}
          maxLength={128}
          required
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-white outline-none transition focus:border-lime-400"
        />
      </div>


      {error && (
        <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}


      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-lime-400 py-4 font-semibold text-black transition hover:bg-lime-300 disabled:opacity-50"
      >

        {loading ? (
          <>
            <LoaderCircle className="animate-spin" size={20} />
            Signing In...
          </>
        ) : (
          <>
            Sign In
            <ArrowRight size={20} />
          </>
        )}

      </button>

    </form>
  );

}

export default LoginForm;
