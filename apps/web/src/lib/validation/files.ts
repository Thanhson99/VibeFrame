import { env } from "@/config/env";

const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const audioTypes = ["audio/mpeg", "audio/wav", "audio/x-wav", "audio/mp4", "audio/aac"];

export type MediaKind = "image" | "audio";

export function validateMediaFile(file: File, kind: MediaKind): string | null {
  if (file.size === 0) {
    return "File is empty.";
  }
  const allowed = kind === "image" ? imageTypes : audioTypes;
  if (!allowed.includes(file.type)) {
    return `Unsupported ${kind} type.`;
  }
  const limitMb = kind === "image" ? env.NEXT_PUBLIC_MAX_IMAGE_SIZE_MB : env.NEXT_PUBLIC_MAX_AUDIO_SIZE_MB;
  if (file.size > limitMb * 1024 * 1024) {
    return `${kind === "image" ? "Image" : "Audio"} must be ${limitMb}MB or smaller.`;
  }
  return null;
}

export function acceptedTypes(kind: MediaKind) {
  return (kind === "image" ? imageTypes : audioTypes).join(",");
}

export async function validateImageDecodes(file: File): Promise<string | null> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      bitmap.close();
      return null;
    } catch {
      return "Image could not be decoded.";
    }
  }

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      resolve("Image could not be decoded.");
    };
    image.src = url;
  });
}
