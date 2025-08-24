import dotenv from "dotenv";
import express from "express";
import routes from "./routes/index.js"; // cái này là router
import bodyParser from "body-parser";
import cors from "cors";
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Test route
app.get("/", (req, res) => {
  res.send("Hello World!");
});

// Middlewares
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());

// 👇 Gắn router trực tiếp
app.use("/api", routes);

// Server listen
app.listen(port, () => {
  console.log(`✅ Server is running on port: ${port}`);
});
