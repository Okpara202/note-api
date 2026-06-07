import { IRegisterInput, ILoginInput } from "../interfaces/auth.interface";
import { ValidationResult } from "../middleware/validate";

// True if value is a string with actual content.
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

// Very small email shape check.
const looksLikeEmail = (value: string): boolean => /^\S+@\S+\.\S+$/.test(value);

// Register: valid email + password of at least 6 characters.
export const validateRegister = (
  body: unknown,
): ValidationResult<IRegisterInput> => {
  const errors: string[] = [];
  const input = (body ?? {}) as Partial<IRegisterInput>;

  if (!isNonEmptyString(input.email) || !looksLikeEmail(input.email)) {
    errors.push("'email' must be a valid email address");
  }
  if (!isNonEmptyString(input.password) || input.password.length < 6) {
    errors.push("'password' is required and must be at least 6 characters");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      email: (input.email as string).trim().toLowerCase(),
      password: input.password as string,
    },
  };
};

// Login: email and password must simply be present.
export const validateLogin = (body: unknown): ValidationResult<ILoginInput> => {
  const errors: string[] = [];
  const input = (body ?? {}) as Partial<ILoginInput>;

  if (!isNonEmptyString(input.email)) {
    errors.push("'email' is required");
  }
  if (!isNonEmptyString(input.password)) {
    errors.push("'password' is required");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      email: (input.email as string).trim().toLowerCase(),
      password: input.password as string,
    },
  };
};
