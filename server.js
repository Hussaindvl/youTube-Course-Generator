import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import router from "./routes/CourseRouter.js";
import connectDB from "./config/db.js";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";
import multer from "multer";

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
app.use(cors());
app.use(express.json()); // Middleware to parse JSON data
app.use(morgan("dev"));

// Use the router for course-related routes
app.use("/api/v1/courses", router);

// Serve static files from the "uploads" directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
    return res.status(200).send("<h1>Hi Developers, Hussain is here</h1>");
});

const port = 3000; // Provide a default port if not set in .env
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});