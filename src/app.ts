import express, { Application, Request, Response } from "express";
import noteRoutes from "./routes/note.routes";
import { errorHandler, notFoundHandler } from "./middleware/error-handler";
import { requestLogger } from "./middleware/logger";

const app: Application = express();

app.use(express.json()); // parse JSON bodies
app.use(requestLogger); // log every request

// Health check.
app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Notes API is running" });
});

// Note endpoints.
app.use("/api/notes", noteRoutes);

app.use(notFoundHandler); // unknown routes -> 404
app.use(errorHandler); // central error handler (last)

export default app;
