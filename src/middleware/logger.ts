import { Request, Response, NextFunction } from "express";

// Shape of one logged request.
interface RequestLog {
  method: string;
  url: string;
  statusCode: number;
  durationMs: number;
  timestamp: string;
}

// Log every request once the response is done (method, url, status, time).
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const startTime = Date.now();

  // "finish" fires after the response is sent, so we get the real status code.
  res.on("finish", () => {
    const log: RequestLog = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Date.now() - startTime,
      timestamp: new Date().toISOString(),
    };

    console.log(
      `[${log.timestamp}] ${log.method} ${log.url} -> ${log.statusCode} (${log.durationMs}ms)`,
    );
  });

  next();
};
