
import { useState } from "react";
import { Link } from "react-router-dom";
import { registerUser } from "../services/authService";
import { ArrowRight, LoaderCircle } from "lucide-react";

function RegisterForm() {

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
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
    setSuccess("");

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    try {

      setLoading(true);

      const user = await registerUser({
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
      });

      setSuccess(
        `Welcome ${user.full_name}! Your account was created successfully.`
      );

      setFormData({
        full_name: "",
        email: "",
        password: "",
        confirm_password: "",
      });

    } catch (error) {

      const message = error.response?.data?.detail;

      setError(
        typeof message === "string"
          ? message
          : "Registration failed. Please check your details."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Full Name
        </label>

        <input
          type="text"
          name="full_name"
          value={formData.full_name}
          onChange={handleChange}
          placeholder="Enter your full name"
          minLength={2}
          maxLength={100}
          required
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-white outline-none transition focus:border-lime-400"
        />
      </div>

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
          placeholder="Minimum 8 characters"
          minLength={8}
          maxLength={128}
          required
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-white outline-none transition focus:border-lime-400"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Confirm Password
        </label>

        <input
          type="password"
          name="confirm_password"
          value={formData.confirm_password}
          onChange={handleChange}
          placeholder="Confirm your password"
          required
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-white outline-none transition focus:border-lime-400"
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {success && (
        <p className="rounded-lg bg-lime-400/10 p-3 text-sm text-lime-400">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-lime-400 py-4 font-semibold text-black transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <>
            <LoaderCircle className="animate-spin" size={20} />
            Creating Account...
          </>
        ) : (
          <>
            Create Account
            <ArrowRight size={20} />
          </>
        )}
      </button>

      <p className="text-center text-sm text-gray-400">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-lime-400 hover:underline"
        >
          Sign In
        </Link>
      </p>

    </form>
  );
}

export default RegisterForm;
