const config = require('../config/config');

// 日志级别
const LOG_LEVELS = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3
};

// 当前日志级别
const currentLevel = LOG_LEVELS[config.logger.level] || LOG_LEVELS.info;

// 日志工具类
class Logger {
    // 调试日志
    static debug(message, meta = {}) {
        if (LOG_LEVELS.debug >= currentLevel) {
            this.log('debug', message, meta);
        }
    }
    
    // 信息日志
    static info(message, meta = {}) {
        if (LOG_LEVELS.info >= currentLevel) {
            this.log('info', message, meta);
        }
    }
    
    // 警告日志
    static warn(message, meta = {}) {
        if (LOG_LEVELS.warn >= currentLevel) {
            this.log('warn', message, meta);
        }
    }
    
    // 错误日志
    static error(message, meta = {}) {
        if (LOG_LEVELS.error >= currentLevel) {
            this.log('error', message, meta);
        }
    }
    
    // 通用日志方法
    static log(level, message, meta = {}) {
        const timestamp = new Date().toISOString();
        
        if (config.logger.format === 'json') {
            console.log(JSON.stringify({
                timestamp,
                level,
                message,
                ...meta
            }));
        } else {
            console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, meta);
        }
    }
}

module.exports = Logger;