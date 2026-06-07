import { Schema, model } from "mongoose";
import { INoteDocument } from "../interfaces/note.interface";
import { ICategory } from "../interfaces/category.interface";

// Embedded category. Both fields required, so the shape is validated by the DB.
const categorySchema = new Schema<ICategory>(
  {
    id: {
      type: String,
      required: [true, "Category id is required"],
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
    },
  },
  { _id: false }, // don't give the sub-document its own id
);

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
    // Every note must have one category.
    category: {
      type: categorySchema,
      required: [true, "Category is required"],
    },
    // The owner of the note (links to a User document).
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true, // auto createdAt / updatedAt

    toJSON: {
      virtuals: true,
      versionKey: false,
      // Return a clean "id" instead of "_id".
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret._id;
        delete ret._id;
      },
    },
  },
);

export const Note = model<INoteDocument>("Note", noteSchema);
