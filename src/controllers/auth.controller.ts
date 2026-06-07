import { NextFunction } from "express";
import { User } from "../models/user.model";
import { signToken } from "../utils/jwt";
import { BadRequestError, ConflictError } from "../errors/custom-errors";
import {
  RegisterRequest,
  LoginRequest,
  TypedResponse,
} from "../types/api.types";
import { IAuthResponse } from "../interfaces/auth.interface";

// POST /api/auth/register - create a user and return a JWT.
export const register = async (
  req: RegisterRequest,
  res: TypedResponse<IAuthResponse>,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body;

    // Reject duplicate emails.
    const existing = await User.findOne({ email });
    if (existing) {
      throw new ConflictError("Email is already registered");
    }

    // Password is hashed by the model's pre-save hook.
    const user = await User.create({ email, password });
    const token = signToken({ userId: user.id, email: user.email });

    res.status(201).json({
      success: true,
      data: { token, user: { id: user.id, email: user.email } },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login - check credentials and return a JWT.
export const login = async (
  req: LoginRequest,
  res: TypedResponse<IAuthResponse>,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body;

    // Need the password field, which is select:false by default.
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      throw new BadRequestError("Invalid email or password");
    }

    const token = signToken({ userId: user.id, email: user.email });

    res.status(200).json({
      success: true,
      data: { token, user: { id: user.id, email: user.email } },
    });
  } catch (error) {
    next(error);
  }
};
