function errorHandler(error, req, res, next) {
    console.error(error);

    if (error.name === "SequelizeValidationError" ||
        error.name === "SequelizeUniqueConstraintError") {
        return res.status(400).json({
            success: false,
            message: error.errors.map(item => item.message).join(" ")
        });
    }

    if (error.name === "SequelizeForeignKeyConstraintError") {
        return res.status(400).json({
            success: false,
            message: "Please select a valid category."
        });
    }

    res.status(500).json({
        success: false,
        message: "Something went wrong on the server."
    });
}

module.exports = errorHandler;
