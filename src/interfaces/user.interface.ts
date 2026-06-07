import { Document } from "mongoose";

// A user stored in the database.
export interface IUser {
  email: string;
  password: string; // stored hashed, never in plain text
  createdAt: Date;
  updatedAt: Date;
}

// A user as a Mongoose document, with a helper to check a password.
export interface IUserDocument extends IUser, Document {
  comparePassword(candidate: string): Promise<boolean>;
}
