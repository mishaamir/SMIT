
const express = require("express");
const rateLimit = require("express-rate-limit");

const upload = require("../middleware/uploadMiddleware");

const {
    registerStudent,
    verifyEmail,
    loginStudent,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

const {
    registerValidation,
    loginValidation,
    handleValidation
} = require("../middleware/validationMiddleware");


const router = express.Router();


// Login Rate Limiter
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many login attempts. Try again later."
    }
});


// Password Recovery Rate Limiter
const recoveryLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many requests. Try again later."
    }
});


// Student Registration
router.post(
    "/register",
    upload.single("profileImage"),
    registerValidation,
    handleValidation,
    registerStudent
);


// Email Verification
router.get(
    "/verify/:token",
    verifyEmail
);


// Student Login
router.post(
    "/login",
    loginLimiter,
    loginValidation,
    handleValidation,
    loginStudent
);


// Forgot Password
router.post(
    "/forgot-password",
    recoveryLimiter,
    (req, res, next) => {
        if (
            !req.body.email ||
            !/^\S+@\S+\.\S+$/.test(req.body.email)
        ) {
            return res.status(400).json({
                message: "Enter a valid email"
            });
        }

        next();
    },
    forgotPassword
);


// Reset Password
router.post(
    "/reset-password/:token",
    recoveryLimiter,
    resetPassword
);


// Export Router
module.exports = router;
