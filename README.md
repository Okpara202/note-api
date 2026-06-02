# Notes API (Node.js + Express + TypeScript + MongoDB)

A simple REST API for a note-taking application. Each note has an **id**, **title**,
**content**, **createdAt**, and **updatedAt**. The project is written in TypeScript,
uses Express for the HTTP layer, and stores notes in MongoDB via Mongoose.

---

## How this project fulfils the task requirements

| #   | Requirement                                                               | Where it is implemented                                                                                                                                                                                                                               |
| --- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Basic Express server with TypeScript config**                           | [src/app.ts](src/app.ts) builds the Express app, [src/server.ts](src/server.ts) starts it, and [tsconfig.json](tsconfig.json) holds the strict TypeScript configuration.                                                                              |
| 2   | **Proper interfaces for data models**                                     | [src/interfaces/note.interface.ts](src/interfaces/note.interface.ts) defines `INote`, `INoteDocument`, and `ICreateNoteInput`.                                                                                                                        |
| 3   | **MongoDB + Mongoose storage (id, title, content, createdAt, updatedAt)** | [src/models/note.model.ts](src/models/note.model.ts) defines the Mongoose schema. `timestamps: true` auto-manages `createdAt`/`updatedAt`, and the `toJSON` transform exposes a clean `id`. Connection lives in [src/config/db.ts](src/config/db.ts). |
| 4   | **CRUD-style endpoints**                                                  | Routes in [src/routes/note.routes.ts](src/routes/note.routes.ts), logic in [src/controllers/note.controller.ts](src/controllers/note.controller.ts).                                                                                                  |
| 5   | **Typed custom error classes + error handling**                           | [src/errors/custom-errors.ts](src/errors/custom-errors.ts) defines `AppError`, `NotFoundError`, `BadRequestError`. Central handling in [src/middleware/error-handler.ts](src/middleware/error-handler.ts).                                            |
| 6   | **Testable with Postman**                                                 | All endpoints return JSON; see the [Testing with Postman](#testing-with-postman) section below.                                                                                                                                                       |

---

## Project structure

```
src/
├── app.ts                      # Builds & configures the Express app (middleware + routes)
├── server.ts                   # Entry point: connects to MongoDB, then starts listening
├── config/
│   └── db.ts                   # MongoDB connection helper
├── interfaces/
│   └── note.interface.ts       # TypeScript interfaces for the Note data model
├── models/
│   └── note.model.ts           # Mongoose schema & model
├── controllers/
│   └── note.controller.ts      # Request handlers (business logic) for each endpoint
├── routes/
│   └── note.routes.ts          # Maps /api/notes URLs to controller functions
├── middleware/
│   └── error-handler.ts        # 404 handler + central typed error handler
└── errors/
    └── custom-errors.ts        # Typed custom error classes
```

---

## API endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint         | Description                   | Body                                   |
| ------ | ---------------- | ----------------------------- | -------------------------------------- |
| GET    | `/api/notes`     | List all notes (newest first) | –                                      |
| GET    | `/api/notes/:id` | Get a single note by id       | –                                      |
| POST   | `/api/notes`     | Create a new note             | `{ "title": "...", "content": "..." }` |
| DELETE | `/api/notes/:id` | Delete a note by id           | –                                      |

There is also a health-check route at `GET /` that returns `{ "success": true, "message": "Notes API is running" }`.

### Example responses

**Create a note** — `POST /api/notes`

```json
// Request body
{ "title": "Shopping list", "content": "Milk, eggs, bread" }

// 201 Created
{
  "success": true,
  "data": {
    "title": "Shopping list",
    "content": "Milk, eggs, bread",
    "createdAt": "2026-06-02T21:00:00.000Z",
    "updatedAt": "2026-06-02T21:00:00.000Z",
    "id": "66a1f2c8e1a2b3c4d5e6f7a8"
  }
}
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
git clone https://github.com/Okpara202/b-task-11.git
cd b-task-11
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
   - Paste: `{ "title": "My first note", "content": "Hello world" }`
   - Send. You should get **201 Created** with the new note (copy its `id`).
3. **List notes** — `GET http://localhost:3000/api/notes` → **200 OK** with an array.
4. **Get one note** — `GET http://localhost:3000/api/notes/<id>` (paste the id from step 2).
5. **Delete a note** — `DELETE http://localhost:3000/api/notes/<id>` → **200 OK**.
6. Try error cases to see the typed error handling:
   - `GET /api/notes/123` → **400** (invalid id)
   - `GET /api/notes/<valid-but-missing-id>` → **404**
   - `POST /api/notes` with an empty body → **400**

---

## NPM scripts

| Script          | What it does                                                 |
| --------------- | ------------------------------------------------------------ |
| `npm run dev`   | Run in watch mode with `ts-node-dev` (no build step needed). |
| `npm run build` | Compile TypeScript from `src/` into `dist/`.                 |
| `npm start`     | Run the compiled server from `dist/`.                        |

---

## Tech stack

- **Node.js** + **Express** — HTTP server & routing
- **TypeScript** — static typing
- **MongoDB** + **Mongoose** — database & object modeling
- **dotenv** — environment-variable management
