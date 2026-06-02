import {
  ICreateNoteInput,
  IUpdateNoteInput,
} from "../interfaces/note.interface";
import { ICategory } from "../interfaces/category.interface";
import { ValidationResult } from "../middleware/validate";

// True if value is a string with actual content.
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

// Check a category is { id, name } with both as non-empty strings.
const validateCategory = (value: unknown): string[] => {
  const errors: string[] = [];
  if (typeof value !== "object" || value === null) {
    return ["'category' must be an object with 'id' and 'name'"];
  }
  const category = value as Partial<ICategory>;
  if (!isNonEmptyString(category.id)) {
    errors.push("'category.id' is required and must be a non-empty string");
  }
  if (!isNonEmptyString(category.name)) {
    errors.push("'category.name' is required and must be a non-empty string");
  }
  return errors;
};

// Create note: title, content and category are all required.
export const validateCreateNote = (
  body: unknown,
): ValidationResult<ICreateNoteInput> => {
  const errors: string[] = [];
  const input = (body ?? {}) as Partial<ICreateNoteInput>;

  if (!isNonEmptyString(input.title)) {
    errors.push("'title' is required and must be a non-empty string");
  }
  if (!isNonEmptyString(input.content)) {
    errors.push("'content' is required and must be a non-empty string");
  }
  errors.push(...validateCategory(input.category));

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      title: (input.title as string).trim(),
      content: (input.content as string).trim(),
      category: input.category as ICategory,
    },
  };
};

// Update note: all fields optional, but at least one valid field is required.
export const validateUpdateNote = (
  body: unknown,
): ValidationResult<IUpdateNoteInput> => {
  const errors: string[] = [];
  const input = (body ?? {}) as Partial<IUpdateNoteInput>;
  const data: IUpdateNoteInput = {};

  if (input.title !== undefined) {
    if (!isNonEmptyString(input.title)) {
      errors.push("'title' must be a non-empty string");
    } else {
      data.title = input.title.trim();
    }
  }

  if (input.content !== undefined) {
    if (!isNonEmptyString(input.content)) {
      errors.push("'content' must be a non-empty string");
    } else {
      data.content = input.content.trim();
    }
  }

  if (input.category !== undefined) {
    const categoryErrors = validateCategory(input.category);
    if (categoryErrors.length > 0) {
      errors.push(...categoryErrors);
    } else {
      data.category = input.category as ICategory;
    }
  }

  // Nothing valid to update.
  if (errors.length === 0 && Object.keys(data).length === 0) {
    errors.push(
      "Provide at least one field to update ('title', 'content' or 'category')",
    );
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, data };
};
