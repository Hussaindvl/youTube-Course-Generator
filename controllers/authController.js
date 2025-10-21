import jwt from "jsonwebtoken";
import UserModel from "../models/UserModel.js";

const minutesToMs = (m) => m * 60 * 1000;

const signAccessToken = (user) => {
    return jwt.sign(
        { sub: user._id.toString(), role: user.role },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" }
    );
};

const signRefreshToken = (user) => {
    return jwt.sign(
        { sub: user._id.toString() },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );
};

const setAuthCookies = (res, accessToken, refreshToken) => {
    const isProd = process.env.NODE_ENV === "production";
    res.cookie("access_token", accessToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        maxAge: minutesToMs(15),
        path: "/",
    });
    res.cookie("refresh_token", refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
    });
};

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: "name, email and password are required" });
        }
        const existing = await UserModel.findOne({ email });
        if (existing) return res.status(409).json({ error: "Email already registered" });

        const user = new UserModel({ name, email });
        await user.setPassword(password);
        await user.save();

        const accessToken = signAccessToken(user);
        const refreshToken = signRefreshToken(user);
        setAuthCookies(res, accessToken, refreshToken);
        return res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        return res.status(500).json({ error: "Registration failed", details: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: "email and password are required" });
        const user = await UserModel.findOne({ email }).select("+passwordHash name email role");
        if (!user) return res.status(401).json({ error: "Invalid credentials" });
        const valid = await user.validatePassword(password);
        if (!valid) return res.status(401).json({ error: "Invalid credentials" });

        const accessToken = signAccessToken(user);
        const refreshToken = signRefreshToken(user);
        setAuthCookies(res, accessToken, refreshToken);
        return res.status(200).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        return res.status(500).json({ error: "Login failed", details: error.message });
    }
};

export const refresh = async (req, res) => {
    try {
        const token = req.cookies?.refresh_token;
        if (!token) return res.status(401).json({ error: "No refresh token" });
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await UserModel.findById(decoded.sub);
        if (!user) return res.status(401).json({ error: "Invalid token" });
        const newAccess = signAccessToken(user);
        res.cookie("access_token", newAccess, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: minutesToMs(15),
            path: "/",
        });
        return res.status(200).json({ ok: true });
    } catch (error) {
        return res.status(401).json({ error: "Invalid refresh token", details: error.message });
    }
};

export const logout = async (req, res) => {
    res.clearCookie("access_token", { path: "/" });
    res.clearCookie("refresh_token", { path: "/" });
    return res.status(200).json({ ok: true });
};

export const me = async (req, res) => {
    const user = req.user;
    return res.status(200).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
};

export default { register, login, refresh, logout, me };


