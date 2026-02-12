const Logger = require('../utils/logger');

// 错误处理中间件
function errorHandler(err, req, res, next) {
    // 记录错误
    Logger.error('Server error', {
        error: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method
    });
    
    // 定义错误状态码
    let statusCode = 500;
    let errorMessage = 'Internal Server Error';
    
    // 根据错误类型设置不同的状态码和错误信息
    if (err.name === 'ValidationError') {
        statusCode = 400;
        errorMessage = 'Validation Error';
    } else if (err.name === 'SyntaxError' && err instanceof SyntaxError) {
        statusCode = 400;
        errorMessage = 'Invalid JSON';
    } else if (err.name === 'UnauthorizedError') {
        statusCode = 401;
        errorMessage = 'Unauthorized';
    } else if (err.name === 'ForbiddenError') {
        statusCode = 403;
        errorMessage = 'Forbidden';
    } else if (err.name === 'NotFoundError') {
        statusCode = 404;
        errorMessage = 'Not Found';
    }
    
    // 返回错误响应
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
        error: errorMessage,
        message: err.message || errorMessage,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }));
}

// 自定义错误类
class AppError extends Error {
    constructor(message, statusCode, name = 'AppError') {
        super(message);
        this.name = name;
        this.statusCode = statusCode;
        Error.captureStackTrace(this, this.constructor);
    }
}

// 导出错误处理中间件和自定义错误类
module.exports = {
    errorHandler,
    AppError
};