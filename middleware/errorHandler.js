
function errorHandler(err, req, res, next) {

    console.error(err);

    // Invalid MongoDB ObjectId
    if (err.name === "CastError") {
        return res.status(400).json({
            message: "Invalid ID"
        });
    }

    // Mongoose validation error
    if (err.name === "ValidationError") {
        return res.status(400).json({
            message: err.message
        });
    }

    // Duplicate value error
    if (err.code === 11000) {
        return res.status(409).json({
            message: "This value already exists"
        });
    }

    // Unexpected error
    res.status(500).json({
        message: "Internal server error"
    });
}

module.exports = errorHandler;
