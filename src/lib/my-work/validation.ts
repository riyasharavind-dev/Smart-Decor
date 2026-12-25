import type { WorkStatus } from "@/types/my-work";

export const WORK_IMAGES_BUCKET = "work-images";
export const MAX_IMAGE_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/avif",
] as const;

export const FOCAL_POINT_OPTIONS = [
  { value: "50% 50%", label: "Center" },
  { value: "50% 20%", label: "Top" },
  { value: "50% 80%", label: "Bottom" },
  { value: "20% 50%", label: "Left" },
  { value: "80% 50%", label: "Right" },
] as const;

export function validateImageFile(file: File): string | null {
  const mime = file.type.toLowerCase();
  const isAllowedMime = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(
    mime
  );
  const hasImageExt = /\.(jpe?g|png|webp|heic|heif|avif)$/i.test(file.name);

  if (!isAllowedMime && !hasImageExt) {
    return `"${file.name}" is not a supported image format (JPEG, PNG, WebP, HEIC, AVIF).`;
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 10 MB maximum file size.`;
  }

  return null;
}

export function generateUploadId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatPriceINR(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export interface WorkPayloadInput {
  id?: string;
  title: string;
  description: string;
  category_id: string | null;
  price: number;
  status: WorkStatus;
  is_featured?: boolean;
  focal_point: string;
  images: Array<{
    storage_path: string;
    is_cover: boolean;
    display_order: number;
  }>;
}

export function validateWorkPayload(input: WorkPayloadInput): string | null {
  if (!input.title.trim()) {
    return "Work title is required.";
  }
  if (input.title.trim().length > 120) {
    return "Work title must be 120 characters or fewer.";
  }
  if (!input.description.trim()) {
    return "Short description is required.";
  }
  if (input.description.trim().length > 320) {
    return "Description must be 320 characters or fewer.";
  }
  if (!input.category_id?.trim()) {
    return "Please select a category.";
  }
  if (!Number.isFinite(input.price) || input.price < 0) {
    return "Price must be a valid non-negative number.";
  }
  if (input.status !== "draft" && input.status !== "published") {
    return "Invalid work status.";
  }
  if (input.status === "published" && input.images.length === 0) {
    return "Please upload at least one landscape image before publishing.";
  }
  return null;
}
