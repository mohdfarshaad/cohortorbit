import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { prisma } from "../prisma.js";
import { mapRole } from "../utils/mapRole.js";

const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET!;

const { JsonWebTokenError } = jwt;

export async function verifyJWT(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return next(ApiError.unauthorized("No Token found"));
    }

    const decodedToken = jwt.verify(token, ACCESS_SECRET) as JwtPayload;
    const user = await prisma.user.findUnique({
      where: { id: decodedToken.id },
    });

    if (!user) {
      return next(ApiError.unauthorized("Invalid Token: no user found"));
    }

    req.user = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: mapRole(user.role),
      isActive: user.isActive,
      createdAt: user.createdAt,
      phone: user.phone ?? undefined,
      avatarUrl: user.avatarUrl ?? undefined,
    };
    next();
  } catch (error) {
    if (error instanceof JsonWebTokenError)
      return next(
        ApiError.unauthorized(error?.message || "Invalid Access Token"),
      );
    else {
      console.error(error);
    }
  }
}

export async function optionalJWT(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return next();
  return verifyJWT(req, res, next);
}

export const isInstructor = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const role = req.user?.role;
  if (role === "INSTRUCTOR") {
    next();
  } else {
    return next(ApiError.accessDenied());
  }
};

export const isStudent = (req: Request, res: Response, next: NextFunction) => {
  const role = req.user?.role;
  if (role === "STUDENT") {
    next();
  } else {
    return next(ApiError.accessDenied());
  }
};

export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  const role = req.user?.role;
  if (role === "ADMIN") {
    next();
  } else {
    return next(ApiError.accessDenied());
  }
};

export const isInstructorOrAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const role = req.user?.role;
  if (role === "INSTRUCTOR" || role === "ADMIN") {
    next();
  } else {
    return next(ApiError.accessDenied());
  }
};
