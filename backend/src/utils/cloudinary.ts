import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

export type ResourceType = "auto" | "video" | "image" | "raw";

export async function uploadOnCloudinary(
  uploadFilePath: string | undefined,
  resourceType: ResourceType,
) {
  try {
    if (!uploadFilePath) return "Local file path is not found";

    const response = await cloudinary.uploader.upload(uploadFilePath, {
      resource_type: resourceType,
    });

    if (!response) {
      return null;
    }
    fs.unlinkSync(uploadFilePath);
    return response;
  } catch (error) {
    console.error("Cloudinary upload failed", error);
    throw error;
  }
}
