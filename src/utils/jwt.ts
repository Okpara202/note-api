import jwt, { SignOptions } from "jsonwebtoken";
import { IAuthPayload } from "../interfaces/auth.interface";

// Secret + lifetime come from the environment (with safe-ish defaults for dev).
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN ||
  "1d") as SignOptions["expiresIn"];

// Create a signed token from a typed payload.
export const signToken = (payload: IAuthPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// Verify a token and return the typed payload (throws if invalid/expired).
export const verifyToken = (token: string): IAuthPayload => {
  return jwt.verify(token, JWT_SECRET) as IAuthPayload;
};
