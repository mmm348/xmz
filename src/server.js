const http = require('http');
const fs = require('fs');
const path = require('path');
const config = require('./config/config');
const Logger = require('./utils/logger');
const router = require('./routes/router');

// 创建服务器
const server = http.createServer((req, res) => {
    // 设置 CORS 头
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    // 处理 OPTIONS 请求
    if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
    }
    
    // 解析请求体
    Logger.info('Processing request', {
        path: req.url,
        method: req.method,
        headers: req.headers
    });
    
    if (req.method === 'POST' || req.method === 'PUT') {
        let body = '';
        req.on('data', chunk => {
            body += chunk;
        });
        req.on('end', () => {
            try {
                Logger.debug('Request body received', {
                    body: body
                });
                
                if (req.headers['content-type'] === 'application/json') {
                    req.body = JSON.parse(body);
                } else {
                    req.body = body;
                }
                
                Logger.debug('Request body parsed', {
                    body: req.body
                });
                
                // 处理请求
                Logger.info('Routing request', {
                    path: req.url,
                    method: req.method
                });
                
                router(req, res);
            } catch (error) {
                Logger.error('Error parsing request body', {
                    error: error.message,
                    stack: error.stack
                });
                // 返回错误响应
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
    } else {
        // 处理 GET、DELETE 等请求
        Logger.info('Routing request', {
            path: req.url,
            method: req.method
        });
        
        router(req, res);
    }
});

// 启动服务器
server.listen(config.server.port, () => {
    Logger.info(`Server is running on port ${config.server.port}`, {
        env: config.server.env,
        endpoints: {
            health: `http://localhost:${config.server.port}/api/health`,
            chat: `http://localhost:${config.server.port}/api/chat`,
            register: `http://localhost:${config.server.port}/api/auth/register`,
            login: `http://localhost:${config.server.port}/api/auth/login`,
            resetPassword: `http://localhost:${config.server.port}/api/auth/reset-password`,
            getCurrentUser: `http://localhost:${config.server.port}/api/auth/me`
        }
    });
});

// 处理服务器错误
server.on('error', (error) => {
    Logger.error('Server error', {
        error: error.message,
        stack: error.stack
    });
    process.exit(1);
});

// 处理进程终止信号
process.on('SIGINT', () => {
    Logger.info('Server shutting down...');
    server.close(() => {
        Logger.info('Server stopped');
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    Logger.info('Server shutting down...');
    server.close(() => {
        Logger.info('Server stopped');
        process.exit(0);
    });
});