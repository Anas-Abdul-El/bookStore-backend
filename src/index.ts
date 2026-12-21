import cors from "cors";
import e from "express";
import { errorHandler, notFound } from "./middleware/errorHandler.ts";
import routes from "./routes/index.ts";

const app = e();

const port = 3000;

// Allow the React frontend (Vite dev server) to call the API from the browser.
// Set CORS_ORIGIN to a comma-separated list to allow other origins.
const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(e.json());

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

app.listen(port, (err) => {
  if (err) console.log(err);

  console.log(port);
});
