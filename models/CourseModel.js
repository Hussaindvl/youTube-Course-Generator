import mongoose from "mongoose";

const CourseListSchema = new mongoose.Schema({
    courseId: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        required: true,
    },
    level: {
        type: String,
        required: true,
    },
    courseOutput: {
        type: Object,
        required: true,
    },
    CourseVideo: {
        type: String,
        required: true,
        default: "Yes", // Default value for CourseVideo
    },
    createdBy: {
        type: String,
        required: true,
    },
    userName: {
        type: String,
    },
    userProfileImage: {
        type: String,
    },
    YoutubeID: {
        type: String,
        default: "", // Default to an empty string
    },
    ChapterId: {
        type: String,
    },
    Content: {
        type: Object, // Changed from `json` to `Object` as `json` is not a valid type in Mongoose
    },
    VideoId: {
        type: String,
        default: "", // Default to an empty string
    },
    CourseImage: {
        type: String,
        default: "",
    },
}, { timestamps: true });

export default mongoose.model("CourseList", CourseListSchema);