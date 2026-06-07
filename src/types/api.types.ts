import { Request, Response } from "express";
import {
  INote,
  ICreateNoteInput,
  IUpdateNoteInput,
} from "../interfaces/note.interface";
import {
  IRegisterInput,
  ILoginInput,
  IAuthResponse,
} from "../interfaces/auth.interface";

// Shape of every JSON response. T is the data payload.
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  count?: number;
  message?: string;
}

// Params for /api/notes/:id
export interface NoteIdParams {
  id: string;
}

// Params for /api/notes/categories/:categoryId
export interface CategoryIdParams {
  categoryId: string;
}

// Typed Request aliases so req.params and req.body aren't "any".

// POST /api/notes
export type CreateNoteRequest = Request<
  Record<string, never>,
  ApiResponse<INote>,
  ICreateNoteInput
>;

// PUT /api/notes/:id
export type UpdateNoteRequest = Request<
  NoteIdParams,
  ApiResponse<INote>,
  IUpdateNoteInput
>;

// GET/DELETE /api/notes/:id
export type NoteByIdRequest = Request<NoteIdParams, ApiResponse<INote>>;

// GET /api/notes/categories/:categoryId
export type NotesByCategoryRequest = Request<
  CategoryIdParams,
  ApiResponse<INote[]>
>;

// Typed Response carrying an ApiResponse<T>.
export type TypedResponse<T> = Response<ApiResponse<T>>;

// POST /api/auth/register
export type RegisterRequest = Request<
  Record<string, never>,
  ApiResponse<IAuthResponse>,
  IRegisterInput
>;

// POST /api/auth/login
export type LoginRequest = Request<
  Record<string, never>,
  ApiResponse<IAuthResponse>,
  ILoginInput
>;
