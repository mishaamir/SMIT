const express = require("express");
const rateLimit = require("express-rate-limit");
const upload = require("../middleware/uploadMiddleware");
const { registerStudent, verifyEmail, loginStudent, forgotPassword, resetPassword } = require("../controllers/authController");
const { registerValidation, loginValidation, handleValidation } = require("../middleware/validationMiddleware");

const router = express.Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false, message: { message: "Too many login attempts. Try again later." } });
const recoveryLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { message: "Too many requests. Try again later." } });

router.post("/register", upload.single("profileImage"), registerValidation, handleValidation, registerStudent);
router.get("/verify/:token", verifyEmail);
router.post("/login", loginLimiter, loginValidation, handleValidation, loginStudent);
router.post("/forgot-password", recoveryLimiter, (req, res, next) => {
    if (!req.body.email || !/^\S+@\S+\.\S+$/.test(req.body.email)) return res.status(400).json({ message: "Enter a valid email" });
    next();
}, forgotPassword);
router.post("/reset-password/:token", recoveryLimiter, resetPassword);

module.exports = router;
