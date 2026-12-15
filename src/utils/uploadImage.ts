export async function uploadImageToCloudinary(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body:   formData,
  });

  if (!response.ok) {
    let message = "Image upload failed";
    try {
      const data = await response.json();
      if (data?.error) message = data.error;
    } catch {
      // non-JSON error response — keep the generic message
    }
    throw new Error(message);
  }

  const data = await response.json();
  if (!data?.url) throw new Error("Upload did not return an image URL");
  return data.url as string;
}

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];

export function validateImageFile(file: File): string | null {
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
    return "Only JPEG, PNG, WebP and HEIC images are allowed";
  }
  if (file.size > maxSize) {
    return "Image must be smaller than 5MB";
  }
  return null;
}
