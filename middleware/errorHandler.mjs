// Global Error Handler Middleware: Catches all unhandled exceptions
export const errorHandler = (err, req, res, next) => {
    console.error("Critical Error:", err.stack);
    
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    
    res.status(statusCode).json({
        error: true,
        message: message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack
    });
};
