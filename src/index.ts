import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cookieParser from "cookie-parser";
import cors from 'cors'

// Import routes
import authRoutes from './routes/auth';
import entriesRoutes from './routes/entries';
import userRoutes from './routes/user';
import { METHODS } from 'http';

// Load environment variables
// dotenv.config();

const app = express();
app.use(cookieParser());

// Middleware to parse JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: 'http://localhost:5173', // your frontend URL
    methods: ["GET", "POST", "DELETE", "PATCH"],  
    credentials: true,               // allow sending cookies
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);


// Main API routes
app.use('/api/auth', authRoutes);
app.use('/api/entries', entriesRoutes);
app.use('/api/user', userRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not Found' });
});

// Global error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error', details: err.message || err });
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
