import express from "express";
import cors from "cors";
import paymentRouter from "./routes/payments.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cors())

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use("/api/payments", paymentRouter);

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});