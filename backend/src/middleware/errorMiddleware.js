
const errorMiddleware = (err, req, res, next) => {
    console.error("Error:", err.message);
    
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;

    if (statusCode < 400 || statusCode > 599) {
        statusCode = 500;
    }

    const message =
        statusCode >= 500
            ? "Internal Server Error"
            : err.message || "Request failed";

    res.status(statusCode).json({
        success: false,
        message
    });
};

export default errorMiddleware;
