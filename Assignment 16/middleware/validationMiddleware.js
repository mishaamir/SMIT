
const {
    body,
    validationResult
} = require("express-validator");


// Registration Validation
const registerValidation = [
    body("name")
        .trim()
        .isLength({ min: 2, max: 60 })
        .withMessage("Name must be 2 to 60 characters"),

    body("email")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email"),

    body("password")
        .isLength({ min: 8, max: 72 })
        .withMessage("Password must be 8 to 72 characters"),

    body("course")
        .trim()
        .notEmpty()
        .withMessage("Course is required")
];


// Login Validation
const loginValidation = [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email"),

    body("password")
        .isLength({ min: 1, max: 72 })
        .withMessage("Password is required")
];


// Handle Validation Errors
function handleValidation(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: "Validation failed",
            errors: errors.array()
        });
    }

    next();
}

module.exports = {
    registerValidation,
    loginValidation,
    handleValidation
};
