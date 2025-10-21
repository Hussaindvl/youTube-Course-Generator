import express from "express";
import multer from "multer";
import {
    createCourse,
    getLatestCourse,
    getCoursesForUser,
    getUserCoursesByEmail,
    getCourseById,
    updateCourseMeta,
    updateChapter,
    addVideoDetails,
    deleteCourse,
    getUserCourseImages,
    updateCourseImage,
} from "../controllers/courseController.js";

const router = express.Router();

// RESTful: latest resource helper
router.get("/latest", getLatestCourse);

// GetAll Courses of user
router.get("/user/:userId", getCoursesForUser);

// Create course
router.post("/", createCourse);
// Legacy alias for old frontend until migrated
router.post("/addCourse", createCourse);
// Course Title and Description Updation
router.put("/:courseId", updateCourseMeta);
// Route to update a chapter's title and description
router.put("/:courseId/chapters/:chapterIndex", updateChapter);
// Route to save YoutubeID, ChapterId, Content, and VideoId
router.post("/:courseId/chapters/:chapterIndex/video", addVideoDetails);
// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});
const upload = multer({ storage });

// Route to save CourseImage
router.post("/:courseId/image", upload.single("CourseImage"), updateCourseImage);
// Route to fetch all CourseImages by user email address
router.get("/by-email/:email/images", getUserCourseImages);
// Route to fetch all courses by user email address
router.get("/by-email/:email", getUserCoursesByEmail);
// Route to delete a course by courseId
router.delete("/:courseId", deleteCourse);
// Route to fetch a specific course by courseId
router.get("/:courseId", getCourseById);
export default router;
