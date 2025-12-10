import "dotenv/config";
import express, {type Request, type Response, type NextFunction} from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import {
  registerUser,
  loginUser,
  logoutUser,
  updatePassword
} from "../src/controllers/auth"; 

import { requireAuth } from "./middleware/auth";

const app = express();

// Middlewares
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST", "DELETE", "PATCH"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

/* ============================================================
   ROUTES ONLY (NO LOGIC HERE)
   ============================================================ */

app.post("/api/auth/register", registerUser);

app.post("/api/auth/login", loginUser);

app.post("/api/auth/logout", logoutUser);

app.post("/api/auth/password", requireAuth, updatePassword);

/* ============================================================
   HANDLERS
   ============================================================ */

app.use((_req, res) => {
  res.status(404).json({ error: "Not Found" });
});

app.use((err: any, _req : Request, res: Response, _next: NextFunction) => {
  console.error("Server Error:", err);
  res.status(500).json({
    error: "Internal Server Error",
    details: err.message || err,
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
