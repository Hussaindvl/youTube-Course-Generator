import jwt from "jsonwebtoken";
import UserModel from "../models/UserModel.js";

export const requireAuth = async (req, res, next) => {
    try {
        const bearer = req.headers.authorization;
        const cookieToken = req.cookies?.access_token;
        const token = bearer?.startsWith("Bearer ") ? bearer.slice(7) : cookieToken;
        if (!token) return res.status(401).json({ error: "Unauthorized" });
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        const user = await UserModel.findById(decoded.sub);
        if (!user) return res.status(401).json({ error: "Unauthorized" });
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Unauthorized", details: error.message });
    }
};

export const requireRole = (roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ error: "Forbidden" });
    }
    next();
};


