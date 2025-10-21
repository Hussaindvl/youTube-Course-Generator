import CourseModel from "../models/CourseModel.js";

// Utility to format consistent API responses
const respond = (res, statusCode, payload) => {
    return res.status(statusCode).json(payload);
};

// Create a new course
export const createCourse = async (req, res) => {
    try {
        const { courseId, name, category, level, courseOutput, createdBy, userName, userProfileImage } = req.body;

        if (!courseId || !name || !category || !level || !courseOutput || !createdBy) {
            return respond(res, 400, {
                error: "All required fields must be provided.",
                missingFields: {
                    courseId: !courseId,
                    name: !name,
                    category: !category,
                    level: !level,
                    courseOutput: !courseOutput,
                    createdBy: !createdBy,
                },
            });
        }

        const course = new CourseModel({
            courseId,
            name,
            category,
            level,
            courseOutput,
            createdBy,
            userName,
            userProfileImage,
        });

        await course.save();
        return respond(res, 201, { message: "Course created", course });
    } catch (error) {
        return respond(res, 500, { error: "Failed to create course", details: error.message });
    }
};

// Get latest course (by createdAt desc)
export const getLatestCourse = async (req, res) => {
    try {
        const { createdBy } = req.query;
        const filter = createdBy ? { createdBy } : {};
        const course = await CourseModel.findOne(filter).sort({ createdAt: -1 });
        if (!course) return respond(res, 404, { error: "No courses found" });
        return respond(res, 200, course);
    } catch (error) {
        return respond(res, 500, { error: "Failed to fetch the last course", details: error.message });
    }
};

// Get all courses of a user by userId/email
export const getCoursesForUser = async (req, res) => {
    const { userId } = req.params;
    try {
        const courses = await CourseModel.find({ createdBy: userId }).sort({ createdAt: -1 });
        if (!courses || courses.length === 0) return respond(res, 404, { error: "No courses found for this user" });
        return respond(res, 200, courses);
    } catch (error) {
        return respond(res, 500, { error: "Failed to fetch courses", details: error.message });
    }
};

// Get all courses for user by email (alias)
export const getUserCoursesByEmail = async (req, res) => {
    const { email } = req.params;
    try {
        const courses = await CourseModel.find({ createdBy: email });
        if (!courses || courses.length === 0) return respond(res, 404, { error: "No courses found for this user" });
        return respond(res, 200, courses);
    } catch (error) {
        return respond(res, 500, { error: "Failed to fetch courses", details: error.message });
    }
};

// Get course by courseId
export const getCourseById = async (req, res) => {
    const { courseId } = req.params;
    try {
        const course = await CourseModel.findOne({ courseId });
        if (!course) return respond(res, 404, { error: "Course not found" });
        return respond(res, 200, course);
    } catch (error) {
        return respond(res, 500, { error: "Failed to fetch course", details: error.message });
    }
};

// Update course title and description
export const updateCourseMeta = async (req, res) => {
    const { courseId } = req.params;
    const { courseName, description } = req.body;
    try {
        const course = await CourseModel.findOneAndUpdate(
            { courseId },
            {
                $set: {
                    "courseOutput.courseName": courseName,
                    "courseOutput.description": description,
                },
            },
            { new: true }
        );
        if (!course) return respond(res, 404, { error: "Course not found" });
        return respond(res, 200, { message: "Course updated", course });
    } catch (error) {
        return respond(res, 500, { error: "Failed to update course", details: error.message });
    }
};

// Update chapter title and description by index
export const updateChapter = async (req, res) => {
    const { courseId, chapterIndex } = req.params;
    const { title, description } = req.body;
    try {
        const course = await CourseModel.findOneAndUpdate(
            { courseId },
            {
                $set: {
                    [`courseOutput.chapters.${chapterIndex}.title`]: title,
                    [`courseOutput.chapters.${chapterIndex}.description`]: description,
                },
            },
            { new: true }
        );
        if (!course) return respond(res, 404, { error: "Course not found" });
        return respond(res, 200, { message: "Chapter updated", course });
    } catch (error) {
        return respond(res, 500, { error: "Failed to update chapter", details: error.message });
    }
};

// Add video details to a chapter
export const addVideoDetails = async (req, res) => {
    const { courseId, chapterIndex } = req.params;
    const { YoutubeID, ChapterId, Content, VideoId } = req.body;
    try {
        const course = await CourseModel.findOneAndUpdate(
            { courseId },
            {
                $set: {
                    [`courseOutput.chapters.${chapterIndex}.YoutubeID`]: YoutubeID,
                    [`courseOutput.chapters.${chapterIndex}.ChapterId`]: ChapterId,
                    [`courseOutput.chapters.${chapterIndex}.Content`]: Content,
                    [`courseOutput.chapters.${chapterIndex}.VideoId`]: VideoId,
                },
            },
            { new: true }
        );
        if (!course) return respond(res, 404, { error: "Course not found" });
        return respond(res, 200, { message: "Video details added", course });
    } catch (error) {
        return respond(res, 500, { error: "Failed to add video details", details: error.message });
    }
};

// Delete course by courseId
export const deleteCourse = async (req, res) => {
    const { courseId } = req.params;
    try {
        const course = await CourseModel.findOneAndDelete({ courseId });
        if (!course) return respond(res, 404, { error: "Course not found" });
        return respond(res, 200, { message: "Course deleted", course });
    } catch (error) {
        return respond(res, 500, { error: "Failed to delete course", details: error.message });
    }
};

// List only CourseImage URLs for a user (by email)
export const getUserCourseImages = async (req, res) => {
    const { email } = req.params;
    try {
        const courses = await CourseModel.find({ createdBy: email }, "CourseImage");
        if (!courses || courses.length === 0) return respond(res, 404, { error: "No courses found for this user" });
        const courseImages = courses.map((c) => c.CourseImage);
        return respond(res, 200, courseImages);
    } catch (error) {
        console.error("Error in getUserCourseImages:", error);
        return respond(res, 500, { error: "Failed to fetch CourseImages", details: error.message });
    }
};

// Update CourseImage URL after upload middleware attaches file
export const updateCourseImage = async (req, res) => {
    const { courseId } = req.params;
    try {
        if (!req.file) return respond(res, 400, { error: "No file uploaded" });

        const CourseImage = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

        const course = await CourseModel.findOneAndUpdate(
            { courseId },
            { $set: { CourseImage } },
            { new: true }
        );
        if (!course) return respond(res, 404, { error: "Course not found" });
        return respond(res, 200, { message: "CourseImage updated", course });
    } catch (error) {
        return respond(res, 500, { error: "Failed to update CourseImage", details: error.message });
    }
};

export default {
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
};
