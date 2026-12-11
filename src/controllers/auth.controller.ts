
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

import {
  registerUser,
  loginUser,
} from "../services/auth.service.js";

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return secret;
};

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 24 * 60 * 60 * 1000,
  path: "/",
};

function createToken(user: { id: string }) {
  return jwt.sign(
    { sub: user.id },
    getJwtSecret(),
    { expiresIn: "1d" }
  );
}

export async function register(
  req: Request,
  res: Response
) {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        message: "Enter a name, valid email and password of 8–72 characters.",
      });
    }

    const user = await registerUser(
      name.trim(),
      email.trim().toLowerCase(),
      password
    );

    const token = createToken(user);

    res.cookie("token", token, cookieOptions);

    return res.status(201).json({
      message: "Registration successful",
      user,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "EMAIL_ALREADY_EXISTS"
    ) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Registration failed",
    });
  }
}

export async function login(
  req: Request,
  res: Response
) {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await loginUser(
      email.trim().toLowerCase(),
      password
    );

    const token = createToken(user);

    res.cookie("token", token, cookieOptions);

    return res.json({
      message: "Login successful",
      user,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INVALID_CREDENTIALS"
    ) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Login failed",
    });
  }
}

export function logout(
  _req: Request,
  res: Response
) {
  res.clearCookie("token", cookieOptions);

  return res.json({
    message: "Logout successful",
  });
}

export function getMe(
  req: Request,
  res: Response
) {
  return res.json({
    user: req.user,
  });
}
