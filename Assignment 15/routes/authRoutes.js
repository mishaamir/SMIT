const express = require("express");
const rateLimit = require("express-rate-limit");
const { registerStudent, loginStudent } = require("../controllers/authController");
const {
    registerValidation,
    loginValidation,
    handleValidation
} = require("../middleware/validationMiddleware");

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many login attempts. Try again later." }
});

router.post("/register", registerValidation, handleValidation, registerStudent);
router.post("/login", loginLimiter, loginValidation, handleValidation, loginStudent);

module.exports = router;
