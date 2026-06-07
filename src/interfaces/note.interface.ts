import { Document, Types } from "mongoose";
import { ICategory } from "./category.interface";

// A note stored in the database.
export interface INote {
  title: string;
  content: string;
  category: ICategory;
  user: Types.ObjectId; // the user who owns this note
  createdAt: Date;
  updatedAt: Date;
}

// A note as a Mongoose document (adds _id, .save(), etc).
export interface INoteDocument extends INote, Document {}

// Body sent when creating a note.
export interface ICreateNoteInput {
  title: string;
  content: string;
  category: ICategory;
}

// Body sent when updating a note (all fields optional).
export interface IUpdateNoteInput {
  title?: string;
  content?: string;
  category?: ICategory;
}
