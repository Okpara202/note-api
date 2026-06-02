import { Router } from "express";
import {
  getAllNotes,
  getNoteById,
  getNotesByCategory,
  createNote,
  updateNote,
  deleteNote,
} from "../controllers/note.controller";
import { validateBody } from "../middleware/validate";
import {
  validateCreateNote,
  validateUpdateNote,
} from "../validators/note.validator";
import {
  ICreateNoteInput,
  IUpdateNoteInput,
} from "../interfaces/note.interface";
import { NoteIdParams } from "../types/api.types";

const router = Router();

router.get("/", getAllNotes); // GET    /api/notes
router.get("/categories/:categoryId", getNotesByCategory); // GET    /api/notes/categories/:categoryId
router.get("/:id", getNoteById); // GET    /api/notes/:id

// validateBody runs first to check the JSON body.
router.post(
  "/",
  validateBody<ICreateNoteInput, Record<string, never>>(validateCreateNote),
  createNote,
); // POST   /api/notes
router.put(
  "/:id",
  validateBody<IUpdateNoteInput, NoteIdParams>(validateUpdateNote),
  updateNote,
); // PUT    /api/notes/:id

router.delete("/:id", deleteNote); // DELETE /api/notes/:id

export default router;
