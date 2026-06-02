import { Schema, model } from "mongoose";
import { INoteDocument } from "../interfaces/note.interface";

const noteSchema = new Schema<INoteDocument>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
    },
  },
  {
    timestamps: true,

    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret._id;
        delete ret._id;
      },
    },
  },
);

export const Note = model<INoteDocument>("Note", noteSchema);
