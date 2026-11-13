import bcrypt from "bcryptjs";
import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../utils/token.js";
import { mapRole } from "../../utils/mapRole.js";
import { LoginDTO, RegisterDTO } from "./auth.schema.js";
import { Role } from "../user/user.types.js";

class AuthService {
  async login(loginDto: LoginDTO) {
    const user = await prisma.user.findUnique({
      where: { email: loginDto.email, isActive: true },
    });

    if (!user) {
      throw ApiError.badRequest("Invalid credentials");
    }

    const isValid = await bcrypt.compare(
      loginDto.password,
      user.hashedPassword,
    );

    if (!isValid) {
      throw ApiError.badRequest("Invalid credentials");
    }

    const accessToken = generateAccessToken({
      id: user.id,
      role: mapRole(user.role),
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken, isActive: true },
    });

    return { user, accessToken, refreshToken };
  }

  async register(registerDto: RegisterDTO) {
    const { fullName, email, password, role } = registerDto;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw ApiError.badRequest("Existing user please login");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        hashedPassword,
        role: role || Role.STUDENT,
      },
    });

    const accessToken = generateAccessToken({
      id: user.id,
      role: mapRole(user.role),
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken, isActive: true },
    });

    return { user, accessToken, refreshToken };
  }

  async logout(userId: string) {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });

    return true;
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId, isActive: true },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        avatarUrl: true,
        phone: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw ApiError.notFound("User not found");
    }

    return user;
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw ApiError.badRequest("No refresh token");
    }

    const payload = verifyRefreshToken(refreshToken) as { id: string };

    if (!payload?.id) {
      throw ApiError.unauthorized("Invalid refresh token");
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.id, isActive: true },
    });

    if (!user || user.refreshToken !== refreshToken) {
      throw ApiError.badRequest("Token revoked");
    }

    const newAccessToken = generateAccessToken({
      id: user.id,
      role: mapRole(user.role),
    });

    return { accessToken: newAccessToken };
  }
}

export default AuthService;
