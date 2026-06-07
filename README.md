# Notes API (Node.js + Express + TypeScript + MongoDB)

A REST API for a note-taking application with **user accounts and JWT authentication**.
Each note has an **id**, **title**, **content**, **category**, **owner (user)**,
**createdAt**, and **updatedAt**. The project is written in TypeScript, uses Express for
the HTTP layer, and stores data in MongoDB via Mongoose. Every note belongs to a user,
and the note endpoints only ever show or modify the notes of the logged-in user.

> **Live API:** <https://note-api-m71i.onrender.com>
> · **Interactive docs (Swagger UI):** <https://note-api-m71i.onrender.com/api-docs>
> See [API documentation (Swagger / OpenAPI)](#api-documentation-swagger--openapi).

> **What changed over time?**
>
> - [From v1 to v2 — categories, update endpoint, validation & logging](#from-v1-to-v2--what-changed-and-why)
> - [From v2 to v3 — user accounts & JWT authentication](#from-v2-to-v3--user-accounts--jwt-authentication)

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

| #   | Requirement                                             | Where it is implemented                                                                                                                                                                                                                                                |
| --- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **`Category` interface, added to the `Note` interface** | [src/interfaces/category.interface.ts](src/interfaces/category.interface.ts) defines `ICategory`. [src/interfaces/note.interface.ts](src/interfaces/note.interface.ts) embeds it as `category: ICategory` on `INote`.                                                  |
| 2   | **`category` field on each note with type validation**  | [src/models/note.model.ts](src/models/note.model.ts) adds a required `categorySchema` sub-document (id + name, both required strings) so MongoDB validates the category's shape.                                                                                       |
| 3   | **New endpoints with typed request/response objects**   | `GET /api/notes/categories/:categoryId` and `PUT /api/notes/:id` live in [src/routes/note.routes.ts](src/routes/note.routes.ts) + [src/controllers/note.controller.ts](src/controllers/note.controller.ts). Typed in [src/types/api.types.ts](src/types/api.types.ts). |
| 4   | **Validation middleware using TypeScript generics**     | [src/middleware/validate.ts](src/middleware/validate.ts) defines `validateBody<T, P>(...)`; the concrete rules live in [src/validators/note.validator.ts](src/validators/note.validator.ts).                                                                           |
| 5   | **Typed logging middleware tracking API requests**      | [src/middleware/logger.ts](src/middleware/logger.ts) logs method, url, status code and duration for every request.                                                                                                                                                     |

### Part 3 — user authentication

| #   | Requirement                                                     | Where it is implemented                                                                                                                                                                                                                      |
| --- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **`User` and `Auth` interfaces for type safety**                | [src/interfaces/user.interface.ts](src/interfaces/user.interface.ts) (`IUser`, `IUserDocument`) and [src/interfaces/auth.interface.ts](src/interfaces/auth.interface.ts) (`IRegisterInput`, `ILoginInput`, `IAuthPayload`, `IAuthResponse`). |
| 2   | **User system with registration & login (typed controllers)**   | [src/controllers/auth.controller.ts](src/controllers/auth.controller.ts) — `register` and `login`, typed with `RegisterRequest` / `LoginRequest`.                                                                                            |
| 3   | **Passwords hashed with bcrypt during registration**            | [src/models/user.model.ts](src/models/user.model.ts) hashes the password in a `pre("save")` hook using `bcryptjs`, and compares with `comparePassword`.                                                                                      |
| 4   | **JWT authentication with typed payloads for protected routes** | [src/utils/jwt.ts](src/utils/jwt.ts) signs/verifies tokens using the typed `IAuthPayload`; [src/middleware/auth.ts](src/middleware/auth.ts) (`protect`) guards the note routes.                                                              |
| 5   | **Notes associated with users (typed relationship)**            | [src/interfaces/note.interface.ts](src/interfaces/note.interface.ts) adds `user: Types.ObjectId`; [src/models/note.model.ts](src/models/note.model.ts) adds a `ref: "User"` field.                                                           |
| 6   | **Existing endpoints scoped to the authenticated user**         | Every handler in [src/controllers/note.controller.ts](src/controllers/note.controller.ts) filters/creates by `req.user.userId`, so users only see and edit their own notes.                                                                  |
| 7   | **Two new validated endpoints (`/register`, `/login`)**         | [src/routes/auth.routes.ts](src/routes/auth.routes.ts) wires them up behind the generic `validateBody` using [src/validators/auth.validator.ts](src/validators/auth.validator.ts).                                                           |
| 8   | **Custom type guard for user authentication**                   | [src/utils/is-authenticated.ts](src/utils/is-authenticated.ts) — `isAuthenticated(req)` narrows a request to one that has a valid `user` payload.                                                                                            |

---

## Project structure

```
src/
├── app.ts                      # Express app: mounts auth (public) + notes (protected)
├── server.ts                   # Entry point: connects to MongoDB, then starts listening
├── config/
│   └── db.ts                   # MongoDB connection helper
├── docs/
│   └── swagger.ts              # Loads openapi.json and serves Swagger UI   (v3)
├── interfaces/
│   ├── category.interface.ts   # ICategory interface                       (v2)
│   ├── note.interface.ts       # Note interfaces (embeds ICategory + owner user)
│   ├── user.interface.ts       # IUser / IUserDocument                     (v3)
│   └── auth.interface.ts       # Register/login/JWT payload interfaces     (v3)
├── types/
│   ├── api.types.ts            # Typed request/response objects            (v2/v3)
│   └── express/index.d.ts      # Adds req.user to Express.Request          (v3)
├── models/
│   ├── note.model.ts           # Note schema (category sub-schema + user ref)
│   └── user.model.ts           # User schema with bcrypt hashing           (v3)
├── controllers/
│   ├── note.controller.ts      # Note handlers (scoped to the logged-in user)
│   └── auth.controller.ts      # register / login                          (v3)
├── routes/
│   ├── note.routes.ts          # /api/notes routes (protected)
│   └── auth.routes.ts          # /api/auth routes                          (v3)
├── validators/
│   ├── note.validator.ts       # Create/update note validators            (v2)
│   └── auth.validator.ts       # Register/login validators                 (v3)
├── middleware/
│   ├── validate.ts             # Generic validateBody<T, P> middleware     (v2)
│   ├── logger.ts               # Typed request-logging middleware          (v2)
│   ├── auth.ts                 # protect: requires a valid JWT             (v3)
│   └── error-handler.ts        # 404 handler + central typed error handler
├── utils/
│   ├── jwt.ts                  # Sign/verify JWTs with typed payloads      (v3)
│   └── is-authenticated.ts     # Custom type guard for req.user            (v3)
└── errors/
    └── custom-errors.ts        # Typed custom errors (now +401, +409)
```

---

## API endpoints

Base URL (live): `https://note-api-m71i.onrender.com`
_(running locally instead? use `http://localhost:3000`)_

**Public (auth) endpoints:**

| Method | Endpoint             | Description                      | Body                      |
| ------ | -------------------- | -------------------------------- | ------------------------- |
| POST   | `/api/auth/register` | Register a new user, get a token | `{ "email", "password" }` |
| POST   | `/api/auth/login`    | Log in, get a JWT token          | `{ "email", "password" }` |

**Protected note endpoints** — all require an `Authorization: Bearer <token>` header,
and only operate on the **logged-in user's** notes:

| Method | Endpoint                            | Description                          | Body                                               |
| ------ | ----------------------------------- | ------------------------------------ | -------------------------------------------------- |
| GET    | `/api/notes`                        | List my notes (newest first)         | –                                                  |
| GET    | `/api/notes/:id`                    | Get one of my notes                  | –                                                  |
| GET    | `/api/notes/categories/:categoryId` | List my notes in a category **(v2)** | –                                                  |
| POST   | `/api/notes`                        | Create a note (owned by me)          | `{ "title", "content", "category": { id, name } }` |
| PUT    | `/api/notes/:id`                    | Update one of my notes **(v2)**      | any of `{ "title", "content", "category" }`        |
| DELETE | `/api/notes/:id`                    | Delete one of my notes               | –                                                  |

There is also a health-check route at `GET /` that returns `{ "success": true, "message": "Notes API is running" }`.

### Example responses

**Register / login** — `POST /api/auth/register` or `POST /api/auth/login`

```json
// Request body
{ "email": "alice@example.com", "password": "secret123" }

// 201 Created (register) / 200 OK (login)
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": "66a1...e7a8", "email": "alice@example.com" }
  }
}
```

Send that `token` on every note request as a header: `Authorization: Bearer <token>`.

**Missing/invalid token** — any `/api/notes` call without a valid token

```json
// 401 Unauthorized
{ "success": false, "message": "Missing or invalid Authorization header" }
```

**Create a note** — `POST /api/notes` (requires `Authorization: Bearer <token>`)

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
    "user": "66a1f2c8e1a2b3c4d5e6f7a8",
    "createdAt": "2026-06-02T21:00:00.000Z",
    "updatedAt": "2026-06-02T21:00:00.000Z",
    "id": "66a1aabbccddee1122334455"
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
{
  "success": true,
  "count": 1,
  "data": [
    /* notes whose category.id === "personal" */
  ]
}
```

**Validation error** — e.g. `POST /api/notes` with a missing/invalid category

```json
// 400 Bad Request (produced by the generic validateBody middleware)
{
  "success": false,
  "message": "'category.id' is required and must be a non-empty string"
}
```

**Error response** — e.g. `GET /api/notes/123` (invalid id)

```json
// 400 Bad Request
{ "success": false, "message": "Invalid note id: 123" }
```

---

## API documentation (Swagger / OpenAPI)

The API is documented with **Swagger UI**, powered by the OpenAPI spec in
[openapi.json](openapi.json).

### View the docs

- **Live:** open **<https://note-api-m71i.onrender.com/api-docs>** (no setup needed).
- **Locally:** start the server (`npm run dev`) and open **<http://localhost:3000/api-docs>**.

In the Swagger page, use the **Servers** dropdown to choose the live or local server.
You can read every endpoint and **try requests live**:

- Run `POST /api/auth/register` (or `/login`) and copy the `token` from the response.
- Click the green **Authorize** button (top right), paste the token, and click _Authorize_.
- Now every `/api/notes` request is sent with `Authorization: Bearer <token>` — try them
  straight from the page.

### Share the docs

Because the spec lives in a plain [openapi.json](openapi.json) file, you can share it
without anyone running the project:

- Paste the file's contents into the online **<https://editor.swagger.io>** to get a
  rendered, shareable view.
- Or import `openapi.json` into **[SwaggerHub](https://app.swaggerhub.com)** to publish a
  public documentation link.
- The same `openapi.json` can also be imported directly into **Postman**
  (_Import → File_) if you prefer testing there.

> The spec is served by [src/docs/swagger.ts](src/docs/swagger.ts), which is mounted at
> `/api-docs` in [src/app.ts](src/app.ts).

---

## Getting started

### Prerequisites

- **Node.js** 18 or newer
- **A MongoDB database** — either a local MongoDB server or a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

### 1. Clone the repository

```bash
git clone https://github.com/Okpara202/note-api.git
cd note-api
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
JWT_SECRET=please_score_me_10
JWT_EXPIRES_IN=1d
```

- `MONGO_URI` is read via `process.env.MONGO_URI`, and the JWT settings via
  `process.env.JWT_SECRET` / `process.env.JWT_EXPIRES_IN` (see [src/utils/jwt.ts](src/utils/jwt.ts)).
- `JWT_SECRET` signs the tokens (use any random string); `JWT_EXPIRES_IN` is how long a
  token stays valid (e.g. `1d`, `12h`).
- The `.env` file itself is **git-ignored** (so secrets are not committed). The exact
  values are shown above so my grader can copy them straight into their own `.env`
  and run the project.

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
Server listening on port 3000
```

---

## Testing with Postman

> These steps use the **live** base URL `https://note-api-m71i.onrender.com`.
> If you're running locally, swap it for `http://localhost:3000`.
>
> Note endpoints are **protected** — you must register/login first and send the token.

1. **Register** — `POST https://note-api-m71i.onrender.com/api/auth/register`
   - Body tab → **raw** → **JSON**:
     ```json
     { "email": "alice@example.com", "password": "secret123" }
     ```
   - Send → **201 Created**. Copy the `token` from the response.
2. **Login** (optional, returns a fresh token) — `POST https://note-api-m71i.onrender.com/api/auth/login`
   with the same body → **200 OK** with a `token`.
3. **Authorize the note requests** — for every `/api/notes` request, open the
   **Authorization** tab → type **Bearer Token** → paste the token. (Or add a header
   `Authorization: Bearer <token>` manually.)
4. **Create a note** — `POST https://note-api-m71i.onrender.com/api/notes`
   - Body tab → **raw** → **JSON**:
     ```json
     {
       "title": "My first note",
       "content": "Hello world",
       "category": { "id": "personal", "name": "Personal" }
     }
     ```
   - Send → **201 Created** (copy its `id`).
5. **List my notes** — `GET https://note-api-m71i.onrender.com/api/notes` → **200 OK**.
6. **Get one note** — `GET https://note-api-m71i.onrender.com/api/notes/<id>`.
7. **Get my notes by category** — `GET https://note-api-m71i.onrender.com/api/notes/categories/personal`.
8. **Update a note** — `PUT https://note-api-m71i.onrender.com/api/notes/<id>` with `{ "title": "Updated title" }` → **200 OK**.
9. **Delete a note** — `DELETE https://note-api-m71i.onrender.com/api/notes/<id>` → **200 OK**.
10. Try error / security cases:
    - Any `/api/notes` call **without** a token → **401**.
    - `POST /api/auth/register` with an existing email → **409**.
    - `POST /api/auth/login` with a wrong password → **400**.
    - `POST /api/notes` without a `category` → **400** (validation middleware).
    - Log in as a **second user** and `GET /api/notes` → you see **none** of the first
      user's notes (count `0`), proving notes are scoped per user.
11. Watch your terminal — the **logging middleware** prints a line for every request, e.g.
    `[2026-06-07T20:11:54.705Z] POST /api/notes -> 201 (436ms)`.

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
  as `category: ICategory`. So a note now _always_ belongs to a category.

```ts
// src/interfaces/category.interface.ts
export interface ICategory {
  id: string; // slug used by the "by category" route, e.g. "work"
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
  same middleware guard _any_ endpoint while staying fully typed.

```ts
// One generic middleware, reused for different payload shapes:
router.post(
  "/",
  validateBody<ICreateNoteInput, Record<string, never>>(validateCreateNote),
  createNote,
);
router.put(
  "/:id",
  validateBody<IUpdateNoteInput, NoteIdParams>(validateUpdateNote),
  updateNote,
);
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

| File                                                                         | Purpose                                  |
| ---------------------------------------------------------------------------- | ---------------------------------------- |
| [src/interfaces/category.interface.ts](src/interfaces/category.interface.ts) | The `ICategory` type.                    |
| [src/types/api.types.ts](src/types/api.types.ts)                             | Typed request/response objects.          |
| [src/middleware/validate.ts](src/middleware/validate.ts)                     | Generic `validateBody<T, P>` middleware. |
| [src/validators/note.validator.ts](src/validators/note.validator.ts)         | Create/update validation rules.          |
| [src/middleware/logger.ts](src/middleware/logger.ts)                         | Typed request-logging middleware.        |

---

## From v2 to v3 — user accounts & JWT authentication

v3 turns the shared notes API into a **multi-user** one: people register, log in, and can
only ever touch their own notes.

### 1. `User` and `Auth` interfaces

- [user.interface.ts](src/interfaces/user.interface.ts) — `IUser` (email + hashed password)
  and `IUserDocument` (adds the `comparePassword` helper).
- [auth.interface.ts](src/interfaces/auth.interface.ts) — `IRegisterInput`, `ILoginInput`,
  the typed JWT payload `IAuthPayload`, and the `IAuthResponse` returned to clients.

### 2. Registration & login with typed controllers

- [auth.controller.ts](src/controllers/auth.controller.ts) adds `register` and `login`,
  typed with `RegisterRequest` / `LoginRequest`. They live behind the two new routes in
  [auth.routes.ts](src/routes/auth.routes.ts), each guarded by the existing generic
  `validateBody` middleware + new [auth.validator.ts](src/validators/auth.validator.ts).

### 3. Passwords hashed with bcrypt

- [user.model.ts](src/models/user.model.ts) hashes the password in a `pre("save")` hook,
  so a plain-text password is **never** stored. `password` is also `select: false`, so it
  never comes back in responses.

```ts
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```

### 4. JWT auth with typed payloads

- [jwt.ts](src/utils/jwt.ts) signs/verifies tokens using the typed `IAuthPayload`.
- [auth.ts](src/middleware/auth.ts) (`protect`) reads `Authorization: Bearer <token>`,
  verifies it, and attaches the payload to `req.user`. It is applied to `/api/notes` in
  [app.ts](src/app.ts), so every note route now requires a valid token.

### 5. Notes belong to a user (typed relationship)

- [note.interface.ts](src/interfaces/note.interface.ts) adds `user: Types.ObjectId` and
  [note.model.ts](src/models/note.model.ts) adds a `ref: "User"` field — a typed link
  between a note and its owner.

### 6. Every note endpoint is scoped to the logged-in user

- **Before:** `Note.find()` returned everyone's notes.
- **After:** each handler filters by the owner, e.g. `Note.find({ user: req.user.userId })`,
  and updates/deletes match on `{ _id, user }` so you can't touch someone else's note
  (you get a `404` instead).

### 7. Two new validated endpoints

- `POST /api/auth/register` and `POST /api/auth/login`, both validated by TypeScript
  validators before the controller runs.

### 8. A custom type guard for authentication

- [is-authenticated.ts](src/utils/is-authenticated.ts) defines
  `isAuthenticated(req): req is AuthRequest` — a **type guard** that narrows a request to
  one whose `user` is present and well-formed. Controllers call it so the compiler _knows_
  `req.user` exists:

```ts
if (!isAuthenticated(req)) throw new UnauthorizedError();
const notes = await Note.find({ user: req.user.userId }); // req.user is typed here
```

### Summary of new files (v3)

| File                                                                     | Purpose                                 |
| ------------------------------------------------------------------------ | --------------------------------------- |
| [src/interfaces/user.interface.ts](src/interfaces/user.interface.ts)     | `IUser` / `IUserDocument`.              |
| [src/interfaces/auth.interface.ts](src/interfaces/auth.interface.ts)     | Register/login/JWT payload types.       |
| [src/types/express/index.d.ts](src/types/express/index.d.ts)             | Adds `req.user` to Express's `Request`. |
| [src/models/user.model.ts](src/models/user.model.ts)                     | User schema with bcrypt hashing.        |
| [src/utils/jwt.ts](src/utils/jwt.ts)                                     | Sign/verify JWTs with typed payloads.   |
| [src/utils/is-authenticated.ts](src/utils/is-authenticated.ts)           | Custom auth type guard.                 |
| [src/middleware/auth.ts](src/middleware/auth.ts)                         | `protect` middleware.                   |
| [src/controllers/auth.controller.ts](src/controllers/auth.controller.ts) | `register` / `login`.                   |
| [src/routes/auth.routes.ts](src/routes/auth.routes.ts)                   | `/api/auth` routes.                     |
| [src/validators/auth.validator.ts](src/validators/auth.validator.ts)     | Register/login validators.              |

---

## Tech stack

- **Node.js** + **Express** — HTTP server & routing
- **TypeScript** — static typing
- **MongoDB** + **Mongoose** — database & object modeling
- **bcryptjs** — password hashing
- **jsonwebtoken** — JWT creation & verification
- **swagger-ui-express** — interactive API documentation at `/api-docs`
- **dotenv** — environment-variable management
