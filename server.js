import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import router from "./routes/CourseRouter.js";
import authRouter from "./routes/AuthRouter.js";
import connectDB from "./config/db.js";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";
import multer from "multer";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
import compression from "compression";
import cookieParser from "cookie-parser";

// Ensure the "uploads" directory exists
const uploadsDir = path.join(path.resolve(), "uploads");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
    console.log("Uploads directory created.");
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/"); // Save files in the "uploads" directory
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`); // Generate a unique filename
    },
});
const upload = multer({ storage });

// Define __dirname for ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
connectDB();

const app = express();
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(",") || ["http://localhost:3001", "http://localhost:3000"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["Content-Length"],
}));
// Explicitly handle preflight for API routes (Express 5 path-to-regexp v6 compatible)
app.options(/^\/api\/.*$/, cors());
app.use(express.json()); // Middleware to parse JSON data
app.use(cookieParser());
app.use(morgan("dev"));
app.use(helmet());
// Sanitize specific objects manually to avoid assigning to req.query (Express 5)
app.use((req, res, next) => {
    if (req.body) mongoSanitize.sanitize(req.body);
    if (req.params) mongoSanitize.sanitize(req.params);
    if (req.headers) mongoSanitize.sanitize(req.headers);
    next();
});
app.use(hpp());
app.use(compression());

// rate limit all API routes
const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
app.use("/api/", apiLimiter);

// Use the router for course-related routes
app.use("/api/v1/courses", router);
// Auth routes
app.use("/api/v1/auth", authRouter);

// Serve static files from the "uploads" directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// app.get("/", (req, res) => {
//     return res.status(200).send("<h1>Hi Developers, Hussain is here</h1>");
// });

// const port = 3000; // Provide a default port if not set in .env

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});