import React, { useState } from "react";
import { Upload, Trash2, Loader2, Image as ImageIcon } from "lucide-react";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (newUrl: string) => void;
  folder?: string;
  placeholder?: string;
  helperText?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  folder = "uploads",
  placeholder = "https://... or choose a file from your desktop",
  helperText,
}) => {
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (PNG, JPG, WEBP).");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== "string") return;
      const token = localStorage.getItem("sweet_delight_token");
      if (!token) {
        // Guest user: keep data URL locally until order submission uploads it server-side
        onChange(reader.result);
        return;
      }

      setUploading(true);
      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            image: reader.result,
            folder,
            oldUrl: value || undefined,
          }),
        });
        if (res.status === 401) {
          onChange(reader.result);
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");
        onChange(data.url);
      } catch (err: any) {
        setError(err.message || "Failed to upload image.");
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDeleteImage = async () => {
    if (!value) return;
    setError("");
    const token = localStorage.getItem("sweet_delight_token");
    setDeleting(true);
    try {
      if (value.includes("res.cloudinary.com") && token) {
        await fetch("/api/upload", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ url: value }),
        });
      }
      onChange("");
    } catch (err: any) {
      setError(err.message || "Failed to delete image.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-amber-900/80">{label}</label>

      <div className="flex flex-wrap items-center gap-2">
        {/* Desktop File Picker */}
        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#57313f] hover:bg-[#85465b] text-white text-xs font-bold rounded-xl cursor-pointer transition shrink-0">
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
          <span>{uploading ? "Uploading..." : "Choose from Desktop"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading || deleting}
            className="hidden"
          />
        </label>

        {/* Manual Delete from Cloudinary */}
        {value && (
          <button
            type="button"
            onClick={handleDeleteImage}
            disabled={uploading || deleting}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl cursor-pointer transition shrink-0 disabled:opacity-50"
          >
            {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            <span>{deleting ? "Deleting..." : "Delete Image"}</span>
          </button>
        )}

        {/* Optional URL input */}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-[180px] text-xs px-3 py-2 bg-white border border-amber-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-300"
        />
      </div>

      {/* Preview */}
      {value && (
        <div className="flex items-center gap-3 p-2 bg-amber-50/50 border border-amber-200/70 rounded-xl">
          <img
            src={value}
            alt="Preview"
            className="w-14 h-14 object-cover rounded-lg border border-amber-200 shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
              <ImageIcon size={12} />
              {value.includes("res.cloudinary.com") ? "Saved in Cloudinary" : "Image ready"}
            </span>
            <p className="text-[10px] text-amber-900/60 truncate">{value}</p>
          </div>
        </div>
      )}

      {helperText && <p className="text-[11px] text-gray-500">{helperText}</p>}
      {error && <p className="text-[11px] text-rose-600 font-medium">{error}</p>}
    </div>
  );
};
