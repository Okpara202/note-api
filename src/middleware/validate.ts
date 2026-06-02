import { Request, Response, NextFunction, RequestHandler } from "express";
import { BadRequestError } from "../errors/custom-errors";

// Result of validating a body: either the typed data, or a list of errors.
export type ValidationResult<T> =
  | { valid: true; data: T }
  | { valid: false; errors: string[] };

// A function that checks an unknown body against type T.
export type Validator<T> = (body: unknown) => ValidationResult<T>;

export const validateBody = <T, P = Record<string, string>>(
  validator: Validator<T>,
): RequestHandler<P, unknown, T> => {
  return (
    req: Request<P, unknown, T>,
    _res: Response,
    next: NextFunction,
  ): void => {
    const result = validator(req.body);

    // Invalid body -> hand a 400 to the error handler.
    if (!result.valid) {
      return next(new BadRequestError(result.errors.join("; ")));
    }

    // Valid -> save the cleaned data for the controller.
    req.body = result.data;
    next();
  };
};
