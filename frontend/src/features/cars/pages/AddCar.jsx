
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Plus, LoaderCircle } from "lucide-react";

import {
  createCar,
  uploadCarImage,
} from "../services/carService";

import CarImageUpload from "../components/CarImageUpload";

const initialForm = {
  brand: "",
  model: "",
  year: new Date().getFullYear(),
  category: "sedan",
  transmission: "automatic",
  fuel_type: "petrol",
  seats: 5,
  daily_rate: "",
  description: "",
};

function AddCar() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Step 1: Create vehicle in PostgreSQL
      const payload = {
        ...formData,
        year: Number(formData.year),
        seats: Number(formData.seats),
        daily_rate: Number(formData.daily_rate),
        description: formData.description.trim() || null,
        cover_image_url: null,
      };

      const createdCar = await createCar(payload);

      // Step 2: Upload image using the newly created vehicle ID
      if (imageFile) {
        await uploadCarImage(createdCar.id, imageFile);
      }

      // Step 3: Navigate to vehicle management
      navigate("/admin/cars");
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : detail || "Failed to create vehicle."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#171717] px-4 py-3 text-white outline-none focus:border-lime-400";

  const labelClass = "mb-2 block text-sm text-gray-400";

  return (
    <div className="min-h-screen bg-[#090909] px-4 py-12 text-white">
      <div className="mx-auto max-w-4xl">

        <Link
          to="/admin/cars"
          className="mb-8 inline-flex items-center gap-2 text-gray-400 hover:text-lime-400"
        >
          <ArrowLeft size={18} />
          Back to vehicles
        </Link>

        <h1 className="mb-2 text-3xl font-bold">
          Add New Vehicle
        </h1>

        <p className="mb-8 text-gray-400">
          Add a new vehicle to your VELOX fleet.
        </p>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-white/10 bg-[#111111] p-6 md:p-8"
        >

          <CarImageUpload
            imageUrl=""
            onImageSelect={setImageFile}
            onImageRemove={() => setImageFile(null)}
          />

          <div className="grid gap-5 md:grid-cols-2">

            <div>
              <label className={labelClass}>Brand</label>
              <input
                className={inputClass}
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="BMW"
                required
                minLength={2}
                maxLength={100}
              />
            </div>

            <div>
              <label className={labelClass}>Model</label>
              <input
                className={inputClass}
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="530i M Sport"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Manufacturing Year</label>
              <input
                className={inputClass}
                type="number"
                name="year"
                value={formData.year}
                onChange={handleChange}
                min="1950"
                max="2100"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Category</label>
              <select
                className={inputClass}
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="sedan">Sedan</option>
                <option value="suv">SUV</option>
                <option value="sports">Sports</option>
                <option value="luxury">Luxury</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Transmission</label>
              <select
                className={inputClass}
                name="transmission"
                value={formData.transmission}
                onChange={handleChange}
              >
                <option value="automatic">Automatic</option>
                <option value="manual">Manual</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Fuel Type</label>
              <select
                className={inputClass}
                name="fuel_type"
                value={formData.fuel_type}
                onChange={handleChange}
              >
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="electric">Electric</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Seats</label>
              <input
                className={inputClass}
                type="number"
                name="seats"
                value={formData.seats}
                onChange={handleChange}
                min="1"
                max="20"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Daily Rate (₹)</label>
              <input
                className={inputClass}
                type="number"
                name="daily_rate"
                value={formData.daily_rate}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                required
              />
            </div>

          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              className={inputClass}
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={5}
              maxLength={2000}
              placeholder="Describe the vehicle..."
            />
          </div>

          <div className="flex flex-col gap-3 pt-4 sm:flex-row">

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-lime-400 px-6 py-3 font-semibold text-black hover:bg-lime-300 disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}

              {loading ? "Creating Vehicle..." : "Create Vehicle"}
            </button>

            <Link
              to="/admin/cars"
              className="rounded-lg border border-white/10 px-6 py-3 text-center text-gray-300 hover:bg-white/5"
            >
              Cancel
            </Link>

          </div>
        </form>
      </div>
    </div>
  );
}

export default AddCar;
