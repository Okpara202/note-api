import fs from "fs";
import path from "path";

// Load the OpenAPI spec from the repo root
const specPath = path.join(__dirname, "..", "..", "openapi.json");

export const openApiSpec = JSON.parse(fs.readFileSync(specPath, "utf-8"));
