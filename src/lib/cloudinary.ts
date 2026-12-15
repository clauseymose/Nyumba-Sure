import { v2 as cloudinary } from "cloudinary";

const cloudName =
  process.env.CLOUDINARY_CLOUD_NAME ||
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

cloudinary.config({
  cloud_name: cloudName,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadImage(
  file: string,
  folder = "nyumba-sure/properties"
): Promise<string> {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder,
      resource_type: "image",
      transformation: [
        {
          width: 1200,
          height: 800,
          crop: "fill",
          quality: "auto",
        },
      ],
    });

    return result.secure_url;
  } catch (error) {
    console.error("CLOUDINARY FULL ERROR:", error);
    throw error;
  }
}
