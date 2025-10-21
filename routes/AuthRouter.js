import express from "express";
import cookieParser from "cookie-parser";
import { register, login, refresh, logout, me } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// ensure cookies parsed for refresh/access tokens
router.use(cookieParser());

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", requireAuth, me);

export default router;


