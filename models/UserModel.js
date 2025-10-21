import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, trim: true, required: true, minlength: 2, maxlength: 80 },
        email: { type: String, required: true, unique: true, lowercase: true, index: true },
        passwordHash: { type: String, required: true, select: false },
        role: { type: String, enum: ["user", "admin"], default: "user", index: true },
        avatarUrl: { type: String },
    },
    { timestamps: true }
);

// Ensure email uniqueness at the DB level as well
userSchema.index({ email: 1 }, { unique: true });

// Instance method to set password
userSchema.methods.setPassword = async function setPassword(plainPassword) {
    const saltRounds = 12;
    this.passwordHash = await bcrypt.hash(plainPassword, saltRounds);
};

// Instance method to validate password
userSchema.methods.validatePassword = async function validatePassword(plainPassword) {
    return bcrypt.compare(plainPassword, this.passwordHash);
};

const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
export default UserModel;


