import express, { Application, Request, Response } from "express";
import swaggerUi from "swagger-ui-express";
import noteRoutes from "./routes/note.routes";
import authRoutes from "./routes/auth.routes";
import { errorHandler, notFoundHandler } from "./middleware/error-handler";
import { requestLogger } from "./middleware/logger";
import { protect } from "./middleware/auth";
import { openApiSpec } from "./docs/swagger";

const app: Application = express();

app.use(express.json()); // parse JSON bodies
app.use(requestLogger); // log every request

// Health check.
app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Notes API is running" });
});

// Interactive API docs (Swagger UI).
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Auth endpoints (public).
app.use("/api/auth", authRoutes);

// Note endpoints (protected - require a valid JWT).
app.use("/api/notes", protect, noteRoutes);

app.use(notFoundHandler); // unknown routes -> 404
app.use(errorHandler); // central error handler (last)

export default app;
