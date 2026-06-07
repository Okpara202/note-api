import { Request } from "express";
import { IAuthPayload } from "../interfaces/auth.interface";

// A request that is guaranteed to have a logged-in user attached.
export type AuthRequest<P = Record<string, string>, ResB = unknown, ReqB = unknown> =
  Request<P, ResB, ReqB> & { user: IAuthPayload };

// Custom type guard: narrows a request to one that has a valid user payload.
// After this returns true, TypeScript knows `req.user` is defined.
export const isAuthenticated = <P, ResB, ReqB>(
  req: Request<P, ResB, ReqB>,
): req is AuthRequest<P, ResB, ReqB> => {
  return (
    req.user !== undefined &&
    typeof req.user.userId === "string" &&
    typeof req.user.email === "string"
  );
};
