
import { useRef, useState } from "react";
import { ImagePlus, X, Upload } from "lucide-react";

function CarImageUpload({
  imageUrl,
  onImageSelect,
  onImageRemove,
}) {
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(imageUrl || "");

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    setPreview((previous) => {
      if (previous.startsWith("blob:")) {
        URL.revokeObjectURL(previous);
      }

      return previewUrl;
    });

    onImageSelect(file);
  }

  function handleRemove() {
    setPreview("");
    onImageRemove();

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <div>
      <label className="mb-3 block text-sm text-gray-400">
        Vehicle Cover Image
      </label>

      {preview ? (
        <div className="relative overflow-hidden rounded-xl border border-white/10">
          <img
            src={preview}
            alt="Vehicle preview"
            className="h-64 w-full object-cover"
          />

          <button
            type="button"
            onClick={handleRemove}
            className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white hover:bg-red-500"
          >
            <X size={18} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex h-56 w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/20 bg-[#171717] text-gray-400 transition hover:border-lime-400 hover:text-lime-400"
        >
          <ImagePlus size={32} />
          <span className="font-medium">Upload vehicle image</span>
          <span className="text-xs">JPG, PNG or WEBP · Max 5 MB</span>
          <Upload size={18} />
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}

export default CarImageUpload;
