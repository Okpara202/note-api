import { Request, Response, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import { Note } from "../models/note.model";
import { BadRequestError, NotFoundError } from "../errors/custom-errors";
import {
  CreateNoteRequest,
  UpdateNoteRequest,
  NoteByIdRequest,
  NotesByCategoryRequest,
  TypedResponse,
} from "../types/api.types";
import { INote } from "../interfaces/note.interface";

// Get all notes
export const getAllNotes = async (
  _req: Request,
  res: TypedResponse<INote[]>,
  next: NextFunction,
) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    next(error);
  }
};

// Get note by Id
export const getNoteById = async (
  req: NoteByIdRequest,
  res: TypedResponse<INote>,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    // Reject invalid Ids
    if (!isValidObjectId(id)) {
      throw new BadRequestError(`Invalid note id: ${id}`);
    }

    const note = await Note.findById(id);
    if (!note) {
      throw new NotFoundError(`No note found with id: ${id}`);
    }

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// Get notes by category id (GET /api/notes/categories/:categoryId)
export const getNotesByCategory = async (
  req: NotesByCategoryRequest,
  res: TypedResponse<INote[]>,
  next: NextFunction,
) => {
  try {
    const { categoryId } = req.params;

    // Find notes whose category.id matches.
    const notes = await Note.find({ "category.id": categoryId }).sort({
      createdAt: -1,
    });

    res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    next(error);
  }
};

// Create Note (body already validated by the validateBody middleware)
export const createNote = async (
  req: CreateNoteRequest,
  res: TypedResponse<INote>,
  next: NextFunction,
) => {
  try {
    const { title, content, category } = req.body;

    const note = await Note.create({ title, content, category });
    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// Update Note (PUT /api/notes/:id — body already validated)
export const updateNote = async (
  req: UpdateNoteRequest,
  res: TypedResponse<INote>,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw new BadRequestError(`Invalid note id: ${id}`);
    }

    // Return the updated note and re-check schema rules.
    const note = await Note.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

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

// Delete note by Id
export const deleteNote = async (
  req: NoteByIdRequest,
  res: TypedResponse<INote>,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw new BadRequestError(`Invalid note id: ${id}`);
    }

    const note = await Note.findByIdAndDelete(id);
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
