import { v2 as cloudinary } from "cloudinary";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

export function isCloudinaryConfigured(): boolean {
  return Boolean(cloudName && apiKey && apiSecret);
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

const ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
];
const MAX_BYTES = 8 * 1024 * 1024; // 8MB

export function validateImageFile(file: File) {
  if (!ALLOWED_MIME.includes(file.type)) {
    throw new Error("Only JPEG, PNG, WEBP, AVIF or GIF images are allowed.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Image must be smaller than 8MB.");
  }
}

/**
 * Upload an image buffer to Cloudinary and return its secure URL.
 * When Cloudinary is not configured we store the image as a data URL so that
 * development environments without keys remain fully functional.
 */
export async function uploadImage(
  file: File,
  folder = "chase-autos-and-logistics"
): Promise<string> {
  validateImageFile(file);

  if (!isCloudinaryConfigured()) {
    const buffer = Buffer.from(await file.arrayBuffer());
    return `data:${file.type};base64,${buffer.toString("base64")}`;
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const result = await new Promise<{ secure_url: string }>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: "image" },
        (error, uploaded) => {
          if (error || !uploaded) {
            reject(error || new Error("Cloudinary upload failed."));
            return;
          }
          resolve(uploaded as { secure_url: string });
        }
      );
      stream.end(buffer);
    }
  );

  return result.secure_url;
}
