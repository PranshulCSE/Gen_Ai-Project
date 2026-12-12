const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const requestedStatus = error.statusCode || error.status || 500;
    const statusCode =
        Number.isInteger(requestedStatus) && requestedStatus >= 400 && requestedStatus <= 599
            ? requestedStatus
            : 500;

    if (statusCode >= 500) {
        console.error("Request failed:", req.method, req.originalUrl, error);
    }

    res.status(statusCode).json({
        error: statusCode >= 500 ? "Internal Server Error" : error.message,
    });
};

module.exports = errorHandler; 