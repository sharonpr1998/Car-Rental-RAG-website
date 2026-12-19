
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  LoaderCircle,
} from "lucide-react";

import {
  getCar,
  updateCar,
  uploadCarImage,
} from "../services/carService";

import CarImageUpload from "../components/CarImageUpload";

const initialForm = {
  brand: "",
  model: "",
  year: "",
  category: "sedan",
  transmission: "automatic",
  fuel_type: "petrol",
  seats: 5,
  daily_rate: "",
  description: "",
};

function EditCar() {
  const { carId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imageRemoved, setImageRemoved] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchCar() {
      try {
        const car = await getCar(carId);

        if (!ignore) {
          setFormData({
            brand: car.brand,
            model: car.model,
            year: car.year,
            category: car.category,
            transmission: car.transmission,
            fuel_type: car.fuel_type,
            seats: car.seats,
            daily_rate: car.daily_rate,
            description: car.description || "",
          });

          setImageUrl(car.cover_image_url || "");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.detail ||
              "Failed to load vehicle."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchCar();

    return () => {
      ignore = true;
    };
  }, [carId]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleImageSelect(file) {
    setImageFile(file);
    setImageRemoved(false);
  }

  function handleImageRemove() {
    setImageFile(null);
    setImageUrl("");
    setImageRemoved(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSaving(true);

    try {
      const payload = {
        ...formData,
        year: Number(formData.year),
        seats: Number(formData.seats),
        daily_rate: Number(formData.daily_rate),
        description: formData.description.trim() || null,
      };

      // Remove the old image URL only when the admin requests it.
      if (imageRemoved) {
        payload.cover_image_url = null;
      }

      // Step 1: Update vehicle details.
      await updateCar(carId, payload);

      // Step 2: Upload a replacement image if selected.
      if (imageFile) {
        await uploadCarImage(carId, imageFile);
      }

      navigate("/admin/cars");
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : detail || "Failed to update vehicle."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#171717] px-4 py-3 text-white outline-none focus:border-lime-400";

  const labelClass = "mb-2 block text-sm text-gray-400";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090909] text-white">
        <LoaderCircle className="mr-2 animate-spin" />
        Loading vehicle...
      </div>
    );
  }

  if (error && !formData.brand) {
    return (
      <div className="min-h-screen bg-[#090909] p-8 text-white">
        <p className="mb-4 text-red-400">{error}</p>
        <Link to="/admin/cars" className="text-lime-400">
          Back to vehicles
        </Link>
      </div>
    );
  }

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
          Edit Vehicle
        </h1>

        <p className="mb-8 text-gray-400">
          Update your vehicle information and images.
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
            imageUrl={imageUrl}
            onImageSelect={handleImageSelect}
            onImageRemove={handleImageRemove}
          />

          <div className="grid gap-5 md:grid-cols-2">

            <div>
              <label className={labelClass}>Brand</label>
              <input
                className={inputClass}
                name="brand"
                value={formData.brand}
                onChange={handleChange}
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
            />
          </div>

          <div className="flex flex-col gap-3 pt-4 sm:flex-row">

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-lime-400 px-6 py-3 font-semibold text-black hover:bg-lime-300 disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving ? "Saving Changes..." : "Save Changes"}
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

export default EditCar;
