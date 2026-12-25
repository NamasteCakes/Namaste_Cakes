import { v2 as cloudinary } from "cloudinary";

let configured = false;
let warnedMissing = false;

export function isCloudinaryConfigured(): boolean {
  if (process.env.CLOUDINARY_URL) {
    return true;
  }
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function ensureConfigured(): boolean {
  if (!isCloudinaryConfigured()) {
    if (!warnedMissing) {
      console.warn(
        "[Cloudinary] Credentials not configured (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET). Images will be stored as-is."
      );
      warnedMissing = true;
    }
    return false;
  }

  if (!configured) {
    if (!process.env.CLOUDINARY_URL) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });
    }
    configured = true;
  }
  return true;
}

/**
 * Extracts the Cloudinary public_id from a res.cloudinary.com URL.
 * Example: https://res.cloudinary.com/demo/image/upload/v1234/namaste-cake/products/abc.jpg
 * -> namaste-cake/products/abc
 */
export function extractCloudinaryPublicId(url: string): string | null {
  if (!url || typeof url !== "string" || !url.includes("res.cloudinary.com")) {
    return null;
  }
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?(?:\?.*)?$/);
  return match ? match[1] : null;
}

/**
 * Uploads a base64 data URI or external image URL to Cloudinary with auto optimization
 * (f_auto, q_auto) to save storage and bandwidth, and returns the secure URL.
 */
export async function uploadImageToCloudinary(
  imageInput: string,
  folder = "general"
): Promise<string> {
  if (!imageInput || typeof imageInput !== "string") return imageInput;

  const trimmed = imageInput.trim();
  if (!trimmed) return trimmed;

  // Keep relative local assets or existing Cloudinary URLs as-is
  if (trimmed.startsWith("/") || trimmed.includes("res.cloudinary.com")) {
    return trimmed;
  }

  if (!ensureConfigured()) {
    return trimmed;
  }

  try {
    const result = await cloudinary.uploader.upload(trimmed, {
      folder: `namaste-cake/${folder}`,
      resource_type: "image",
      quality: "auto",
      fetch_format: "auto",
    });
    return result.secure_url;
  } catch (err) {
    console.error(`[Cloudinary] Failed to upload image to folder "${folder}":`, err);
    return trimmed;
  }
}

export async function uploadImagesToCloudinary(
  images: string[],
  folder = "general"
): Promise<string[]> {
  if (!Array.isArray(images) || images.length === 0) return [];
  return Promise.all(images.map((img) => uploadImageToCloudinary(img, folder)));
}

/**
 * Deletes an image from Cloudinary by its URL (with CDN invalidation) to free storage.
 */
export async function deleteImageFromCloudinary(imageUrl: string): Promise<boolean> {
  const publicId = extractCloudinaryPublicId(imageUrl);
  if (!publicId || !ensureConfigured()) {
    return false;
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });
    return result?.result === "ok" || result?.result === "not found";
  } catch (err) {
    console.error(`[Cloudinary] Failed to delete "${publicId}":`, err);
    return false;
  }
}
