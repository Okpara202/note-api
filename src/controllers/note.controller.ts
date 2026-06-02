import { Request, Response, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import { Note } from "../models/note.model";
import { ICreateNoteInput } from "../interfaces/note.interface";
import { BadRequestError, NotFoundError } from "../errors/custom-errors";

// Get all notes
export const getAllNotes = async (
  _req: Request,
  res: Response,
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
  req: Request,
  res: Response,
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

// Create Notes
export const createNote = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, content } = req.body as Partial<ICreateNoteInput>;

    // Ensure title and content is present
    if (!title || !content) {
      throw new BadRequestError("Both 'title' and 'content' are required");
    }

    const note = await Note.create({ title, content });
    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// Delete note by Id
export const deleteNote = async (
  req: Request,
  res: Response,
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
