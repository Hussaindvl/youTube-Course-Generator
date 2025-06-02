import express from "express";
import CourseModel from "../models/CourseModel.js";
import multer from "multer";
import path from "path";

const router = express.Router();

router.get("/getCourse", async (req, res) => {
    try {
        console.log("Fetching the last stored course"); // Debugging log

        // Query the database to fetch the last stored course
        const lastCourse = await CourseModel.findOne().sort({ createdAt: -1 }); // Sort by createdAt in descending order

        if (!lastCourse) {
            console.log("No courses found"); // Debugging log
            return res.status(404).json({ error: "No courses found" });
        }

        console.log("Last course found:", lastCourse); // Debugging log
        res.status(200).json(lastCourse); // Send the last course as a JSON response
    } catch (error) {
        console.error("Error fetching the last course:", error); // Debugging log
        res.status(500).json({ error: "Failed to fetch the last course", details: error.message });
    }
});

// GetAll Courses of user
router.get("/getAllCourses/:userId", async (req, res) => {
    const { userId } = req.params; // Extract userId from the URL

    try {
        console.log(`Fetching all courses for userId: ${userId}`); // Debugging log

        // Query the database to fetch all courses for the given userId
        const courses = await CourseModel.find({ createdBy: userId }).sort({ createdAt: -1 });

        // Check if no courses are found
        if (!courses || courses.length === 0) {
            console.log(`No courses found for userId: ${userId}`); // Debugging log
            return res.status(404).json({ error: "No courses found for this user" });
        }

        console.log(`Courses fetched successfully for userId: ${userId}`, courses); // Debugging log
        res.status(200).json(courses); // Send the courses as a JSON response
    } catch (error) {
        console.error(`Error fetching courses for userId: ${userId}`, error); // Debugging log
        res.status(500).json({ error: "Failed to fetch courses", details: error.message });
    }
});

// Route to add a new course
router.post("/addCourse", async (req, res) => {
    try {
        const { courseId, name, category, level, courseOutput, createdBy, userName, userProfileImage } = req.body;

        // Log the incoming request body for debugging
        console.log("Incoming Request Body:", req.body);

        // Validate required fields
        if (!courseId || !name || !category || !level || !courseOutput || !createdBy) {
            return res.status(400).json({ 
                error: "All required fields must be provided.",
                missingFields: {
                    courseId: !courseId,
                    name: !name,
                    category: !category,
                    level: !level,
                    courseOutput: !courseOutput,
                    createdBy: !createdBy,
                }
            });
        }

        // Create a new course document
        const newCourse = new CourseModel({
            courseId,
            name,
            category,
            level,
            courseOutput,
            createdBy,
            userName,
            userProfileImage,
        });

        // Save the course to the database
        await newCourse.save();
        res.status(201).json({ message: "Course added successfully!", course: newCourse });
    } catch (error) {
        res.status(500).json({ error: "Failed to add course", details: error.message });
    }
});
// Course Title and Description Updation
router.put("/updateCourse/:courseId", async (req, res) => {
    const { courseId } = req.params;
    const { courseName, description } = req.body;

    try {
        console.log(`Updating course with courseId: ${courseId}`); // Debugging log

        // Query the database
        const updatedCourse = await CourseModel.findOneAndUpdate(
            { courseId: courseId },
            { 
                $set: { 
                    "courseOutput.courseName": courseName, 
                    "courseOutput.description": description 
                } 
            },
            { new: true }
        );

        if (!updatedCourse) {
            console.log("Course not found for courseId:", courseId); // Debugging log
            return res.status(404).json({ error: "Course not found" });
        }

        console.log("Course updated successfully:", updatedCourse); // Debugging log
        res.status(200).json({ message: "Course updated successfully", course: updatedCourse });
    } catch (error) {
        console.error("Error updating course:", error); // Debugging log
        res.status(500).json({ error: "Failed to update course", details: error.message });
    }
});
// Route to update a chapter's title and description
router.put("/updateChapter/:courseId/:chapterIndex", async (req, res) => {
    const { courseId, chapterIndex } = req.params; // Extract courseId and chapterIndex from the URL
    const { title, description } = req.body; // Extract updated fields from the request body

    try {
        console.log(`Updating chapter ${chapterIndex} for course with courseId: ${courseId}`); // Debugging log

        // Query the database to update the specific chapter
        const updatedCourse = await CourseModel.findOneAndUpdate(
            { courseId: courseId }, // Match the course by courseId
            { 
                $set: { 
                    [`courseOutput.chapters.${chapterIndex}.title`]: title, 
                    [`courseOutput.chapters.${chapterIndex}.description`]: description 
                } 
            },
            { new: true } // Return the updated document
        );

        if (!updatedCourse) {
            console.log("Course not found for courseId:", courseId); // Debugging log
            return res.status(404).json({ error: "Course not found" });
        }

        console.log("Chapter updated successfully:", updatedCourse); // Debugging log
        res.status(200).json({ message: "Chapter updated successfully", course: updatedCourse });
    } catch (error) {
        console.error("Error updating chapter:", error); // Debugging log
        res.status(500).json({ error: "Failed to update chapter", details: error.message });
    }
});
// Route to save YoutubeID, ChapterId, Content, and VideoId
router.post("/addVideoDetails/:courseId/:chapterIndex", async (req, res) => {
    const { courseId, chapterIndex } = req.params; // Extract courseId and chapterIndex from the URL
    const { YoutubeID, ChapterId, Content, VideoId } = req.body; // Extract fields from the request body

    try {
        console.log(`Adding video details for courseId: ${courseId}, chapterIndex: ${chapterIndex}`); // Debugging log

        // Query the database to update the specific chapter with video details
        const updatedCourse = await CourseModel.findOneAndUpdate(
            { courseId: courseId }, // Match the course by courseId
            { 
                $set: { 
                    [`courseOutput.chapters.${chapterIndex}.YoutubeID`]: YoutubeID,
                    [`courseOutput.chapters.${chapterIndex}.ChapterId`]: ChapterId,
                    [`courseOutput.chapters.${chapterIndex}.Content`]: Content,
                    [`courseOutput.chapters.${chapterIndex}.VideoId`]: VideoId
                } 
            },
            { new: true } // Return the updated document
        );

        if (!updatedCourse) {
            console.log("Course not found for courseId:", courseId); // Debugging log
            return res.status(404).json({ error: "Course not found" });
        }

        console.log("Video details added successfully:", updatedCourse); // Debugging log
        res.status(200).json({ message: "Video details added successfully", course: updatedCourse });
    } catch (error) {
        console.error("Error adding video details:", error); // Debugging log
        res.status(500).json({ error: "Failed to add video details", details: error.message });
    }
      
});
// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/"); // Save files in the "uploads" directory
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`); // Generate a unique filename
    },
});
const upload = multer({ storage });

// Route to save CourseImage
router.post("/addCourseImage/:courseId", upload.single("CourseImage"), async (req, res) => {
    const { courseId } = req.params; // Extract courseId from the URL

    try {
        console.log(`Adding CourseImage for courseId: ${courseId}`); // Debugging log

        // Check if a file was uploaded
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        // Generate the public URL for the uploaded file
        const CourseImage = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

        // Update the CourseImage field in the database
        const updatedCourse = await CourseModel.findOneAndUpdate(
            { courseId: courseId }, // Match the course by courseId
            { $set: { CourseImage: CourseImage } }, // Update the CourseImage field
            { new: true } // Return the updated document
        );

        if (!updatedCourse) {
            console.log("Course not found for courseId:", courseId); // Debugging log
            return res.status(404).json({ error: "Course not found" });
        }

        console.log("CourseImage added successfully:", updatedCourse); // Debugging log
        res.status(200).json({ message: "CourseImage added successfully", course: updatedCourse });
    } catch (error) {
        console.error("Error adding CourseImage:", error); // Debugging log
        res.status(500).json({ error: "Failed to add CourseImage", details: error.message });
    }
});
// Route to fetch all CourseImages by user email address
router.get("/getUserCourseImages/:email", async (req, res) => {
    const { email } = req.params; // Extract email from the URL

    try {
        console.log(`Fetching CourseImages for user email: ${email}`); // Debugging log

        // Query the database to fetch all courses created by the user
        const courses = await CourseModel.find({ createdBy: email }, "CourseImage");

        if (!courses || courses.length === 0) {
            console.log(`No courses found for user email: ${email}`); // Debugging log
            return res.status(404).json({ error: "No courses found for this user" });
        }

        // Extract only the CourseImage fields
        const courseImages = courses.map((course) => course.CourseImage);

        console.log(`CourseImages fetched successfully for user email: ${email}`, courseImages); // Debugging log
        res.status(200).json(courseImages); // Send the CourseImage URLs as a JSON response
    } catch (error) {
        console.error(`Error fetching CourseImages for user email: ${email}`, error); // Debugging log
        res.status(500).json({ error: "Failed to fetch CourseImages", details: error.message });
    }
});
// Route to fetch all courses by user email address
router.get("/getUserCourses/:email", async (req, res) => {
    const { email } = req.params; // Extract email from the URL

    try {
        console.log(`Fetching all courses for user email: ${email}`); // Debugging log

        // Query the database to fetch all courses created by the user
        const courses = await CourseModel.find({ createdBy: email });

        if (!courses || courses.length === 0) {
            console.log(`No courses found for user email: ${email}`); // Debugging log
            return res.status(404).json({ error: "No courses found for this user" });
        }

        // Ensure the CourseImage field is a public URL
        const updatedCourses = courses.map((course) => {
            if (course.CourseImage && course.CourseImage.startsWith("blob:")) {
                course.CourseImage = `${req.protocol}://${req.get("host")}/uploads/${course.CourseImage}`;
            }
            return course;
        });

        console.log(`Courses fetched successfully for user email: ${email}`, updatedCourses); // Debugging log
        res.status(200).json(updatedCourses); // Send the courses as a JSON response
    } catch (error) {
        console.error(`Error fetching courses for user email: ${email}`, error); // Debugging log
        res.status(500).json({ error: "Failed to fetch courses", details: error.message });
    }
});
// Route to delete a course by courseId
router.delete("/deleteCourse/:courseId", async (req, res) => {
    const { courseId } = req.params; // Extract courseId from the URL

    try {
        console.log(`Deleting course with courseId: ${courseId}`); // Debugging log

        // Query the database to delete the course
        const deletedCourse = await CourseModel.findOneAndDelete({ courseId: courseId });

        if (!deletedCourse) {
            console.log(`Course not found for courseId: ${courseId}`); // Debugging log
            return res.status(404).json({ error: "Course not found" });
        }

        console.log("Course deleted successfully:", deletedCourse); // Debugging log
        res.status(200).json({ message: "Course deleted successfully", course: deletedCourse });
    } catch (error) {
        console.error("Error deleting course:", error); // Debugging log
        res.status(500).json({ error: "Failed to delete course", details: error.message });
    }
});
// Route to fetch a specific course by courseId
router.get("/getCourseById/:courseId", async (req, res) => {
    const { courseId } = req.params; // Extract courseId from the URL

    try {
        console.log(`Fetching course with courseId: ${courseId}`); // Debugging log

        // Query the database to fetch the course by courseId
        const course = await CourseModel.findOne({ courseId: courseId });

        if (!course) {
            console.log(`Course not found for courseId: ${courseId}`); // Debugging log
            return res.status(404).json({ error: "Course not found" });
        }

        console.log("Course fetched successfully:", course); // Debugging log
        res.status(200).json(course); // Send the course as a JSON response
    } catch (error) {
        console.error("Error fetching course:", error); // Debugging log
        res.status(500).json({ error: "Failed to fetch course", details: error.message });
    }
});
export default router;
