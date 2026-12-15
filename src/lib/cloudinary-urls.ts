interface CloudinaryTransformOptions {
  width?:   number;
  height?:  number;
  quality?: "auto" | number;
}

/**
 * Injects Cloudinary transformation parameters into an existing
 * Cloudinary URL without needing to re-upload or change storage logic.
 */
export function transformCloudinaryUrl(
  url: string,
  options: CloudinaryTransformOptions = {}
): string {
  if (!url.includes("res.cloudinary.com")) return url;

  const { width, height, quality = "auto" } = options;
  const transforms = [
    "f_webp",
    `q_${quality}`,
    width  ? `w_${width}`  : null,
    height ? `h_${height}` : null,
    width && height ? "c_fill" : null,
  ].filter(Boolean).join(",");

  return url.replace("/upload/", `/upload/${transforms}/`);
}