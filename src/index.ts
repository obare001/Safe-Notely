// src/index.ts
import express, { Express, Request, Response } from "express";
import { prisma } from "./prisma";
import dotenv from "dotenv";

dotenv.config();

const app: Express = express();
app.use(express.json());

app.get("/", async (_req: Request, res: Response) => {
  res.send("Welcome to Express + TS + Prisma (MSSQL)");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`App running on port ${PORT}`);
});
