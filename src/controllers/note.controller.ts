import { Request, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import { Note } from "../models/note.model";
import {
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
} from "../errors/custom-errors";
import {
  CreateNoteRequest,
  UpdateNoteRequest,
  NoteByIdRequest,
  NotesByCategoryRequest,
  TypedResponse,
} from "../types/api.types";
import { INote } from "../interfaces/note.interface";
import { isAuthenticated } from "../utils/is-authenticated";

// Get all notes belonging to the logged-in user.
export const getAllNotes = async (
  req: Request,
  res: TypedResponse<INote[]>,
  next: NextFunction,
) => {
  try {
    if (!isAuthenticated(req)) throw new UnauthorizedError();

    const notes = await Note.find({ user: req.user.userId }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    next(error);
  }
};

// Get one of the user's notes by id.
export const getNoteById = async (
  req: NoteByIdRequest,
  res: TypedResponse<INote>,
  next: NextFunction,
) => {
  try {
    if (!isAuthenticated(req)) throw new UnauthorizedError();
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw new BadRequestError(`Invalid note id: ${id}`);
    }

    const note = await Note.findOne({ _id: id, user: req.user.userId });
    if (!note) {
      throw new NotFoundError(`No note found with id: ${id}`);
    }

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// Get the user's notes in a given category.
export const getNotesByCategory = async (
  req: NotesByCategoryRequest,
  res: TypedResponse<INote[]>,
  next: NextFunction,
) => {
  try {
    if (!isAuthenticated(req)) throw new UnauthorizedError();
    const { categoryId } = req.params;

    const notes = await Note.find({
      "category.id": categoryId,
      user: req.user.userId,
    }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    next(error);
  }
};

// Create a note owned by the logged-in user (body already validated).
export const createNote = async (
  req: CreateNoteRequest,
  res: TypedResponse<INote>,
  next: NextFunction,
) => {
  try {
    if (!isAuthenticated(req)) throw new UnauthorizedError();
    const { title, content, category } = req.body;

    const note = await Note.create({
      title,
      content,
      category,
      user: req.user.userId,
    });
    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// Update one of the user's notes (body already validated).
export const updateNote = async (
  req: UpdateNoteRequest,
  res: TypedResponse<INote>,
  next: NextFunction,
) => {
  try {
    if (!isAuthenticated(req)) throw new UnauthorizedError();
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw new BadRequestError(`Invalid note id: ${id}`);
    }

    // Match on id AND owner so users can't edit other people's notes.
    const note = await Note.findOneAndUpdate(
      { _id: id, user: req.user.userId },
      req.body,
      { new: true, runValidators: true },
    );

    if (!note) {
      throw new NotFoundError(`No note found with id: ${id}`);
    }

    res
      .status(200)
      .json({ success: true, message: "Note updated", data: note });
  } catch (error) {
    next(error);
  }
};

// Delete one of the user's notes.
export const deleteNote = async (
  req: NoteByIdRequest,
  res: TypedResponse<INote>,
  next: NextFunction,
) => {
  try {
    if (!isAuthenticated(req)) throw new UnauthorizedError();
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw new BadRequestError(`Invalid note id: ${id}`);
    }

    const note = await Note.findOneAndDelete({
      _id: id,
      user: req.user.userId,
    });
    if (!note) {
      throw new NotFoundError(`No note found with id: ${id}`);
    }

    res
      .status(200)
      .json({ success: true, message: "Note deleted", data: note });
  } catch (error) {
    next(error);
  }
};
