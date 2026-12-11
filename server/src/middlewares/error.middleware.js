
const errorMiddleware = (err, req, res, next) => {
    const statusCode = err.status || 500;

    // Log full details only for server errors; client errors are expected.
    if (statusCode >= 500) {
        console.error(
            `[Error] ${req.method} ${req.originalUrl} -> ${statusCode}: ${err.message}`
        );
        console.error(err.stack);
    }
    const response = {
        success: false,
        message:
            process.env.NODE_ENV === "production"
                ? "Internal server error."
                : err.message || "Unknown server error.",
    };

    if (
        process.env.NODE_ENV !== "production" &&
        err.details
    ) {
        response.details = err.details;
    }

    res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
