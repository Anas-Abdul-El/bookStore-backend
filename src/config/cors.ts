import type { CorsOptions } from "cors";
import { env } from "./env.ts";

export const corsOptions: CorsOptions = {
  // Only these frontends may call the API from a browser. Requests from other
  // origins get no CORS headers, so the browser blocks them.
  origin: env.CORS_ORIGINS,
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  // Auth uses the Authorization header, not cookies, so credentials aren't needed.
  credentials: false,
  // Let browsers cache the preflight (OPTIONS) response for 10 minutes.
  maxAge: 600,
};
