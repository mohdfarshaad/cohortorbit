import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../utils/token.js";
import { mapRole } from "../../utils/mapRole.js";
import {
  ForgotPasswordDTO,
  LoginDTO,
  RegisterDTO,
  ResetPasswordDTO,
} from "./auth.schema.js";
import { Role } from "../user/user.types.js";

const hashResetToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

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

  async forgotPassword(dto: ForgotPasswordDTO) {
    const user = await prisma.user.findUnique({
      where: { email: dto.email },
    });

    // Do not reveal whether the email exists.
    if (!user) {
      return {
        message:
          "If an account exists for this email, a reset link has been created.",
      };
    }

    const token = randomBytes(32).toString("hex");
    const passwordResetExpiry = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: hashResetToken(token),
        passwordResetExpiry,
      },
    });

    return {
      message:
        "If an account exists for this email, a reset link has been created.",
      // The platform has no mail transport configured yet, so expose the token
      // only outside production to keep local/staging password reset testable.
      ...(process.env.NODE_ENV !== "production" ? { resetToken: token } : {}),
    };
  }

  async resetPassword(dto: ResetPasswordDTO) {
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: hashResetToken(dto.token),
        passwordResetExpiry: { gt: new Date() },
      },
    });

    if (!user) {
      throw ApiError.badRequest("Reset link is invalid or has expired");
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        hashedPassword,
        passwordResetToken: null,
        passwordResetExpiry: null,
        refreshToken: null,
      },
    });

    return true;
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
