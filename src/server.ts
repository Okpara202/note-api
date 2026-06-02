import dotenv from "dotenv";
import app from "./app";
import { connectDB } from "./config/db";

dotenv.config(); // load .env

const PORT = process.env.PORT || 3000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/notes-api";

// Connect to the database, then start listening.
const start = async () => {
  await connectDB(MONGO_URI);

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
};

start();
