import bcrypt from "bcryptjs";
import type { UploadApiResponse } from "cloudinary";
import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";
import { ChangePasswordDTO, UpdateProfileDTO } from "./user.schema.js";
import fs from "fs";

class UserService {
  async getMyProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw ApiError.unauthorized("No user found");
    }

    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDTO) {
    const update = await prisma.user.update({
      where: {
        id: userId,
      },
      data: dto,
    });

    if (!update) {
      throw ApiError.notFound("No user found");
    }

    return true;
  }

  async changePassword(userId: string, dto: ChangePasswordDTO) {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw ApiError.notFound("No user found");
    }

    const isValidPassword = await bcrypt.compare(
      dto.oldPassword,
      user.hashedPassword,
    );

    if (!isValidPassword) {
      throw ApiError.badRequest("Old password is incorrect");
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    const updatePassword = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        hashedPassword: hashedPassword,
      },
    });

    if (!updatePassword) {
      throw ApiError.internal("Password is not updated");
    }

    return true;
  }

  async uploadAvatar(userId: string, filePath: string) {
    if (!userId || !filePath) {
      throw ApiError.badRequest("UserId and file are required");
    }

    const upload = (await uploadOnCloudinary(
      filePath,
      "image",
    )) as UploadApiResponse;

    if (!upload) {
      throw ApiError.internal("Avatar upload failed");
    }

    const avatarUrl = upload.secure_url;

    const avatar = await prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
    });

    fs.unlinkSync(filePath);

    if (!avatar) {
      throw ApiError.internal("Failed to save thumbnail");
    }

    return avatarUrl;
  }
  async deleteAccount(userId: string) {
    const res = await prisma.user.delete({
      where: {
        id: userId,
      },
    });

    if (!res) {
      throw ApiError.notFound("User not found");
    }

    return true;
  }
}

export default UserService;
