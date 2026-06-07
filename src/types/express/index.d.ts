import { IAuthPayload } from "../../interfaces/auth.interface";

// Add the optional `user` field to Express's Request so the auth
// middleware can attach the decoded JWT payload to every request.
declare global {
  namespace Express {
    interface Request {
      user?: IAuthPayload;
    }
  }
}

export {};
