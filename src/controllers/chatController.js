const vendorApiService = require('../services/vendorApiService');
const Logger = require('../utils/logger');

// 聊天控制器
class ChatController {
    // 处理聊天请求
    static async handleChatRequest(req, res) {
        try {
            // 解析请求体
            const { message, vendor = 'alibaba', options = {} } = req.body;
            
            // 验证请求参数
            if (!message) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Message is required' }));
                return;
            }
            
            Logger.info('Chat request received', {
                message: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
                vendor: vendor
            });
            
            // 调用厂商API
            const result = await vendorApiService.callVendorApi(vendor, message, options);
            
            Logger.info('Chat request processed successfully', {
                vendor: result.vendor,
                reply: result.reply.substring(0, 50) + (result.reply.length > 50 ? '...' : '')
            });
            
            // 返回响应
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
                reply: result.reply,
                vendor: result.vendor
            }));
        } catch (error) {
            Logger.error('Error handling chat request', {
                error: error.message,
                stack: error.stack
            });
            
            // 返回错误响应
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
                error: 'Internal Server Error',
                message: error.message || 'Failed to process chat request'
            }));
        }
    }
    
    // 健康检查
    static async healthCheck(req, res) {
        try {
            Logger.info('Health check request received');
            
            // 返回健康状态
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ status: 'ok' }));
        } catch (error) {
            Logger.error('Error handling health check', {
                error: error.message,
                stack: error.stack
            });
            
            // 返回错误响应
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ status: 'error', message: error.message }));
        }
    }
}

module.exports = ChatController;