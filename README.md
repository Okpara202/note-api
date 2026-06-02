# Notes API (Node.js + Express + TypeScript + MongoDB)

A REST API for a note-taking application. Each note has an **id**, **title**,
**content**, **category**, **createdAt**, and **updatedAt**. The project is written in
TypeScript, uses Express for the HTTP layer, and stores notes in MongoDB via Mongoose.

> **Looking for what changed in v2 (categories, update endpoint, validation & logging)?**
> Jump to [From v1 to v2 — what changed and why](#from-v1-to-v2--what-changed-and-why).

---

## How this project fulfils the task requirements

### Part 1 — core API

| #   | Requirement                                                               | Where it is implemented                                                                                                                                                                                                                               |
| --- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Basic Express server with TypeScript config**                           | [src/app.ts](src/app.ts) builds the Express app, [src/server.ts](src/server.ts) starts it, and [tsconfig.json](tsconfig.json) holds the strict TypeScript configuration.                                                                              |
| 2   | **Proper interfaces for data models**                                     | [src/interfaces/note.interface.ts](src/interfaces/note.interface.ts) defines `INote`, `INoteDocument`, and `ICreateNoteInput`.                                                                                                                        |
| 3   | **MongoDB + Mongoose storage (id, title, content, createdAt, updatedAt)** | [src/models/note.model.ts](src/models/note.model.ts) defines the Mongoose schema. `timestamps: true` auto-manages `createdAt`/`updatedAt`, and the `toJSON` transform exposes a clean `id`. Connection lives in [src/config/db.ts](src/config/db.ts). |
| 4   | **CRUD-style endpoints**                                                  | Routes in [src/routes/note.routes.ts](src/routes/note.routes.ts), logic in [src/controllers/note.controller.ts](src/controllers/note.controller.ts).                                                                                                  |
| 5   | **Typed custom error classes + error handling**                           | [src/errors/custom-errors.ts](src/errors/custom-errors.ts) defines `AppError`, `NotFoundError`, `BadRequestError`. Central handling in [src/middleware/error-handler.ts](src/middleware/error-handler.ts).                                            |
| 6   | **Testable with Postman**                                                 | All endpoints return JSON; see the [Testing with Postman](#testing-with-postman) section below.                                                                                                                                                       |

### Part 2 — categories, update, generics & logging

| #   | Requirement                                                  | Where it is implemented                                                                                                                                                                                                                          |
| --- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **`Category` interface, added to the `Note` interface**      | [src/interfaces/category.interface.ts](src/interfaces/category.interface.ts) defines `ICategory`. [src/interfaces/note.interface.ts](src/interfaces/note.interface.ts) embeds it as `category: ICategory` on `INote`.                            |
| 2   | **`category` field on each note with type validation**       | [src/models/note.model.ts](src/models/note.model.ts) adds a required `categorySchema` sub-document (id + name, both required strings) so MongoDB validates the category's shape.                                                                 |
| 3   | **New endpoints with typed request/response objects**        | `GET /api/notes/categories/:categoryId` and `PUT /api/notes/:id` live in [src/routes/note.routes.ts](src/routes/note.routes.ts) + [src/controllers/note.controller.ts](src/controllers/note.controller.ts). Typed in [src/types/api.types.ts](src/types/api.types.ts). |
| 4   | **Validation middleware using TypeScript generics**          | [src/middleware/validate.ts](src/middleware/validate.ts) defines `validateBody<T, P>(...)`; the concrete rules live in [src/validators/note.validator.ts](src/validators/note.validator.ts).                                                     |
| 5   | **Typed logging middleware tracking API requests**           | [src/middleware/logger.ts](src/middleware/logger.ts) logs method, url, status code and duration for every request.                                                                                                                              |

---

## Project structure

```
src/
├── app.ts                      # Builds & configures the Express app (middleware + routes)
├── server.ts                   # Entry point: connects to MongoDB, then starts listening
├── config/
│   └── db.ts                   # MongoDB connection helper
├── interfaces/
│   ├── category.interface.ts   # ICategory interface                       (v2)
│   └── note.interface.ts       # Note interfaces (now embeds ICategory + update input)
├── types/
│   └── api.types.ts            # Typed request/response objects             (v2)
├── models/
│   └── note.model.ts           # Mongoose schema & model (now includes category sub-schema)
├── controllers/
│   └── note.controller.ts      # Request handlers (now typed + getNotesByCategory/updateNote)
├── routes/
│   └── note.routes.ts          # Maps /api/notes URLs to controller functions
├── validators/
│   └── note.validator.ts       # Concrete create/update validators         (v2)
├── middleware/
│   ├── validate.ts             # Generic validateBody<T, P> middleware     (v2)
│   ├── logger.ts               # Typed request-logging middleware          (v2)
│   └── error-handler.ts        # 404 handler + central typed error handler
└── errors/
    └── custom-errors.ts        # Typed custom error classes
```

---

## API endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint                              | Description                          | Body                                              |
| ------ | ------------------------------------- | ------------------------------------ | ------------------------------------------------- |
| GET    | `/api/notes`                          | List all notes (newest first)        | –                                                 |
| GET    | `/api/notes/:id`                      | Get a single note by id              | –                                                 |
| GET    | `/api/notes/categories/:categoryId`   | List notes in a category **(v2)**    | –                                                 |
| POST   | `/api/notes`                          | Create a new note                    | `{ "title", "content", "category": { id, name } }`|
| PUT    | `/api/notes/:id`                      | Update a note **(v2)**               | any of `{ "title", "content", "category" }`       |
| DELETE | `/api/notes/:id`                      | Delete a note by id                  | –                                                 |

There is also a health-check route at `GET /` that returns `{ "success": true, "message": "Notes API is running" }`.

### Example responses

**Create a note** — `POST /api/notes`

```json
// Request body
{
  "title": "Shopping list",
  "content": "Milk, eggs, bread",
  "category": { "id": "personal", "name": "Personal" }
}

// 201 Created
{
  "success": true,
  "data": {
    "title": "Shopping list",
    "content": "Milk, eggs, bread",
    "category": { "id": "personal", "name": "Personal" },
    "createdAt": "2026-06-02T21:00:00.000Z",
    "updatedAt": "2026-06-02T21:00:00.000Z",
    "id": "66a1f2c8e1a2b3c4d5e6f7a8"
  }
}
```

**Update a note** — `PUT /api/notes/:id` (send only the fields you want to change)

```json
// Request body
{ "title": "Shopping list (updated)", "category": { "id": "shopping", "name": "Shopping" } }

// 200 OK
{ "success": true, "message": "Note updated", "data": { /* the updated note */ } }
```

**Get notes by category** — `GET /api/notes/categories/personal`

```json
// 200 OK
{ "success": true, "count": 1, "data": [ /* notes whose category.id === "personal" */ ] }
```

**Validation error** — e.g. `POST /api/notes` with a missing/invalid category

```json
// 400 Bad Request (produced by the generic validateBody middleware)
{ "success": false, "message": "'category.id' is required and must be a non-empty string" }
```

**Error response** — e.g. `GET /api/notes/123` (invalid id)

```json
// 400 Bad Request
{ "success": false, "message": "Invalid note id: 123" }
```

---

## Getting started

### Prerequisites

- **Node.js** 18 or newer
- **A MongoDB database** — either a local MongoDB server or a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

### 1. Clone the repository

```bash
git clone https://github.com/Okpara202/b-task-12.git
cd b-task-12
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root with the following values:

```
PORT=3000
MONGO_URI=mongodb+srv://okparafavour202:okparafavour202@cluster0.oedqz4e.mongodb.net/notes-api
```

- The connection string is read in code via `process.env.MONGO_URI`
  (see [src/server.ts](src/server.ts)).
- The `.env` file itself is **git-ignored** (so secrets are not committed). The exact
  `PORT` and `MONGO_URI` values are shown above so my grader can copy them straight
  into their own `.env` and run the project.

### 4. Run the server

Development (auto-reloads on file changes):

```bash
npm run dev
```

Production (compile TypeScript, then run the compiled JS):

```bash
npm run build
npm start
```

When it starts you should see:

```
Connected to MongoDB
Server listening on http://localhost:3000
```

---

## Testing with Postman

1. Open Postman and create a new request.
2. **Create a note** — `POST http://localhost:3000/api/notes`
   - Go to the **Body** tab → choose **raw** → select **JSON**.
   - Paste:
     ```json
     { "title": "My first note", "content": "Hello world", "category": { "id": "personal", "name": "Personal" } }
     ```
   - Send. You should get **201 Created** with the new note (copy its `id`).
3. **List notes** — `GET http://localhost:3000/api/notes` → **200 OK** with an array.
4. **Get one note** — `GET http://localhost:3000/api/notes/<id>` (paste the id from step 2).
5. **Get notes by category** — `GET http://localhost:3000/api/notes/categories/personal` → **200 OK**.
6. **Update a note** — `PUT http://localhost:3000/api/notes/<id>` with a JSON body such as
   `{ "title": "Updated title" }` → **200 OK** with `"message": "Note updated"`.
7. **Delete a note** — `DELETE http://localhost:3000/api/notes/<id>` → **200 OK**.
8. Try error cases to see the typed error handling + generic validation:
   - `GET /api/notes/123` → **400** (invalid id)
   - `GET /api/notes/<valid-but-missing-id>` → **404**
   - `POST /api/notes` without a `category` → **400** (validation middleware)
   - `PUT /api/notes/<id>` with an empty body `{}` → **400** (nothing to update)
9. Watch your terminal — the **logging middleware** prints a line for every request, e.g.
   `[2026-06-02T22:46:18.960Z] POST /api/notes -> 201 (436ms)`.

---

## NPM scripts

| Script          | What it does                                                 |
| --------------- | ------------------------------------------------------------ |
| `npm run dev`   | Run in watch mode with `ts-node-dev` (no build step needed). |
| `npm run build` | Compile TypeScript from `src/` into `dist/`.                 |
| `npm start`     | Run the compiled server from `dist/`.                        |

---

## From v1 to v2 — what changed and why

The project started as a **basic notes CRUD API (v1)** and was extended into a
**category-aware, validated, observable API (v2)**. Here is the journey, step by step.

### 1. A `Category` type, embedded in every note

- **Before:** a note was just `{ title, content, createdAt, updatedAt }`.
- **After:** a new [`ICategory`](src/interfaces/category.interface.ts) interface
  (`{ id, name }`) was created and added to [`INote`](src/interfaces/note.interface.ts)
  as `category: ICategory`. So a note now *always* belongs to a category.

```ts
// src/interfaces/category.interface.ts
export interface ICategory {
  id: string;   // slug used by the "by category" route, e.g. "work"
  name: string; // human label, e.g. "Work"
}
```

### 2. Database-level validation for the category

- **Before:** the Mongoose schema only knew about `title` and `content`.
- **After:** [note.model.ts](src/models/note.model.ts) gained a dedicated
  `categorySchema` sub-document where both `id` and `name` are **required** strings.
  MongoDB now rejects any note without a properly-shaped category.

### 3. Two new endpoints with typed request/response objects

- **Added** `GET /api/notes/categories/:categoryId` → returns every note whose
  `category.id` matches (`getNotesByCategory`).
- **Added** `PUT /api/notes/:id` → updates a note (`updateNote`).
- To keep these **type-safe**, [src/types/api.types.ts](src/types/api.types.ts) introduces
  typed wrappers around Express's `Request`/`Response` (e.g. `UpdateNoteRequest`,
  `NotesByCategoryRequest`, `ApiResponse<T>`). The controllers no longer use `any`
  for `req.params`/`req.body` — the compiler now checks them.

### 4. Generic validation middleware

- **Before:** validation was a couple of inline `if (!title)` checks inside the controller.
- **After:** a reusable, **generic** middleware
  [`validateBody<T, P>`](src/middleware/validate.ts) runs a validator and either forwards a
  typed body to the controller or throws a `400`. The actual rules live separately in
  [note.validator.ts](src/validators/note.validator.ts) (`validateCreateNote`,
  `validateUpdateNote`). The generics (`T` = body type, `P` = route-params type) let the
  same middleware guard *any* endpoint while staying fully typed.

```ts
// One generic middleware, reused for different payload shapes:
router.post("/", validateBody<ICreateNoteInput, Record<string, never>>(validateCreateNote), createNote);
router.put("/:id", validateBody<IUpdateNoteInput, NoteIdParams>(validateUpdateNote), updateNote);
```

### 5. Typed request logging

- **Added** [logger.ts](src/middleware/logger.ts) — a typed middleware registered in
  [app.ts](src/app.ts) that records each request into a typed `RequestLog` object and
  prints `method`, `url`, final `statusCode` and `duration`:

```
[2026-06-02T22:46:18.960Z] POST /api/notes -> 201 (436ms)
[2026-06-02T22:46:36.769Z] PUT  /api/notes/<id> -> 400 (1ms)
```

### Summary of new files (v2)

| File | Purpose |
| ---- | ------- |
| [src/interfaces/category.interface.ts](src/interfaces/category.interface.ts) | The `ICategory` type. |
| [src/types/api.types.ts](src/types/api.types.ts) | Typed request/response objects. |
| [src/middleware/validate.ts](src/middleware/validate.ts) | Generic `validateBody<T, P>` middleware. |
| [src/validators/note.validator.ts](src/validators/note.validator.ts) | Create/update validation rules. |
| [src/middleware/logger.ts](src/middleware/logger.ts) | Typed request-logging middleware. |

---

## Tech stack

- **Node.js** + **Express** — HTTP server & routing
- **TypeScript** — static typing
- **MongoDB** + **Mongoose** — database & object modeling
- **dotenv** — environment-variable management
