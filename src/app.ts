import express, { Application, Request, Response } from "express";
import noteRoutes from "./routes/note.routes";
import { errorHandler, notFoundHandler } from "./middleware/error-handler";

const app: Application = express();

app.use(express.json());

// Simple health-check endpoint to confirm the server is up.
app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Notes API is running" });
});

//Note endpoints
app.use("/api/notes", noteRoutes);

// handle not found
app.use(notFoundHandler);

app.use(errorHandler);

export default app;
