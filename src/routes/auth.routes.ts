import { Router } from "express";
import { register, login } from "../controllers/auth.controller";
import { validateBody } from "../middleware/validate";
import {
  validateRegister,
  validateLogin,
} from "../validators/auth.validator";
import { IRegisterInput, ILoginInput } from "../interfaces/auth.interface";

const router = Router();

// Bodies are validated first, then handled by the controllers.
router.post(
  "/register",
  validateBody<IRegisterInput, Record<string, never>>(validateRegister),
  register,
); // POST /api/auth/register
router.post(
  "/login",
  validateBody<ILoginInput, Record<string, never>>(validateLogin),
  login,
); // POST /api/auth/login

export default router;
