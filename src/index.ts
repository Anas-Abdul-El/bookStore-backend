import e from "express";

const app = e();

const port = 3000;

app.listen(port, (err) => {
  if (err) console.log(err);

  console.log(port);
});
