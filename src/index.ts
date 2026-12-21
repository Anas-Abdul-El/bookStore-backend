import cors from "cors";
import e from "express";
import { corsOptions } from "./config/cors.ts";
import { errorHandler, notFound } from "./middleware/errorHandler.ts";
import routes from "./routes/index.ts";

const app = e();

const port = 3000;

app.use(cors(corsOptions));
app.use(e.json());

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

app.listen(port, (err) => {
  if (err) console.log(err);

  console.log(port);
});
