import { Document } from "mongoose";

export interface INote {
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface INoteDocument extends INote, Document {}

/**
 * The payload I expect when a client creates a new note.
 */
export interface ICreateNoteInput {
  title: string;
  content: string;
}
