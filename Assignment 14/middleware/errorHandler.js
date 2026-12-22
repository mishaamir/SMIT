function errorHandler(err, req, res, next) {
    console.error(err);

    if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map(item => item.message);

        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: messages
        });
    }

    if (err.name === "CastError" || err.name === "SyntaxError") {
        return res.status(400).json({
            success: false,
            message: "Invalid request data"
        });
    }

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
}

module.exports = errorHandler;