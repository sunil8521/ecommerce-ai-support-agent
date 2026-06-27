import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import ERROR_CLASS from "../error/error.js";
import { prisma } from "../lib/prisma.js";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-change-in-prod";

// ─── Proper type for the authenticated user on req ───────────────────
export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
}

// ─── Extend Express Request globally ─────────────────────────────────
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const isAuthenticated = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // 1. Check for token in cookies first, then in Authorization header
    let token: string | undefined;

    if (req.cookies?.token) {
      token = req.cookies.token;
    } else if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(new ERROR_CLASS(401, "Please login to access this resource"));
    }

    // 2. Verify the token
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };

    // 3. Check if the user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, fullName: true, email: true },
    });

    if (!user) {
      return next(new ERROR_CLASS(401, "User belonging to this token no longer exists"));
    }

    // 4. Attach user to request (properly typed now)
    req.user = user;
    next();
  } catch (error) {
    return next(new ERROR_CLASS(401, "Invalid or expired token"));
  }
};
