const http = require('http');
const fs = require('fs');
const path = require('path');

// 加载环境变量
const env = {};
try {
    const envContent = fs.readFileSync('.env', 'utf8');
    envContent.split('\n').forEach(line => {
        if (line.trim() && !line.startsWith('#')) {
            const [key, value] = line.split('=').map(item => item.trim());
            env[key] = value;
        }
    });
    console.log('Environment variables loaded successfully');
    console.log('Available API keys:', {
        QIANFAN_API_KEY: env.QIANFAN_API_KEY ? '***' : 'Not set',
        NEW_API_KEY: env.NEW_API_KEY ? '***' : 'Not set'
    });
} catch (error) {
    console.log('No .env file found, using default values');
}

const PORT = env.PORT || 3000;

// 创建服务器
const server = http.createServer((req, res) => {
    // 设置 CORS 头
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
    }
    
    // 处理健康检查请求
    if (req.url === '/api/health' && req.method === 'GET') {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ status: 'ok' }));
        return;
    }
    
    // 处理聊天请求
    if (req.url === '/api/chat' && req.method === 'POST') {
        if (req.headers['content-type'] === 'application/json') {
            let body = '';
            req.on('data', chunk => {
                body += chunk;
            });
            req.on('end', () => {
                try {
                    const { message } = JSON.parse(body);
                    
                    if (!message) {
                        res.statusCode = 400;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ error: 'Message is required' }));
                        return;
                    }
                    
                    // 模拟 AI 回复函数
                    function getMockAIReply(message, res) {
                        const lowerMessage = message.toLowerCase();
                        
                        let reply;
                        if (lowerMessage.includes('你好') || lowerMessage.includes('您好') || lowerMessage.includes('hi') || lowerMessage.includes('hello')) {
                            reply = '您好！我是AI客服助手，有什么可以帮助您的吗？';
                        } else if (lowerMessage.includes('价格') || lowerMessage.includes('多少钱') || lowerMessage.includes('怎么卖')) {
                            reply = '我们的商品价格会根据市场情况进行调整，具体价格请查看商品详情页面。例如，新鲜西红柿的价格是¥12.99/斤。';
                        } else if (lowerMessage.includes('配送') || lowerMessage.includes('发货') || lowerMessage.includes('快递')) {
                            reply = '我们提供当日下单，次日送达的服务，满99元免配送费。';
                        } else if (lowerMessage.includes('退款') || lowerMessage.includes('退货')) {
                            reply = '我们支持7天无理由退换货，请确保商品完好无损。';
                        } else if (lowerMessage.includes('客服') || lowerMessage.includes('人工')) {
                            reply = '您可以在工作日9:00-18:00联系我们的人工客服，电话：400-123-4567。';
                        } else if (lowerMessage.includes('谢谢') || lowerMessage.includes('感谢')) {
                            reply = '不客气！如果还有其他问题，随时告诉我。';
                        } else {
                            reply = '感谢您的咨询。请问您还有其他问题吗？';
                        }
                        
                        console.log('Generated mock reply:', reply);
                        res.statusCode = 200;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ reply }));
                        console.log('Chat request processed successfully with mock reply');
                    }
                    
                    // 暂时使用模拟回复，确保服务器不会崩溃
                    // console.log('Using mock AI reply for message:', message);
                    // getMockAIReply(message, res);
                    
                    // 以下是阿里云通义千问API调用代码
                    
                    try {
                        console.log('===== Starting API Call =====');
                        console.log('Calling Alibaba Cloud Tongyi Qianwen API with message:', message);
                        
                        const https = require('https');
                        const options = {
                            hostname: 'ark.cn-beijing.volces.com',
                            path: '/api/v3/chat/completions',
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${env.QIANFAN_API_KEY}`
                            }
                        };
                        
                        const requestBody = {
                            model: 'qwen-turbo',
                            input: {
                                messages: [
                                    {
                                        role: 'user',
                                        content: message
                                    }
                                ]
                            },
                            parameters: {
                                result_format: 'text',
                                temperature: 0.7
                            }
                        };
                        
                        console.log('API Options:', {
                            hostname: options.hostname,
                            path: options.path,
                            method: options.method,
                            headers: {
                                'Content-Type': options.headers['Content-Type'],
                                'Authorization': 'Bearer ***'
                            }
                        });
                        
                        console.log('Request Body:', requestBody);
                        
                        const apiReq = https.request(options, (apiRes) => {
                            console.log('API Response Status:', apiRes.statusCode);
                            console.log('API Response Headers:', apiRes.headers);
                            
                            let data = '';
                            apiRes.on('data', (chunk) => {
                                data += chunk;
                                console.log('Received chunk:', chunk.length, 'bytes');
                            });
                            apiRes.on('end', () => {
                                console.log('API Response Data:', data);
                                try {
                                    const result = JSON.parse(data);
                                    console.log('Parsed Response:', result);
                                    
                                    // 处理阿里云通义千问API的响应格式
                                    if (result.output && result.output.text) {
                                        const reply = result.output.text;
                                        console.log('Generated Reply:', reply);
                                        res.statusCode = 200;
                                        res.setHeader('Content-Type', 'application/json');
                                        res.end(JSON.stringify({ reply }));
                                    } else {
                                        console.error('Invalid response format, using mock reply');
                                        // 使用模拟回复作为备用方案
                                        getMockAIReply(message, res);
                                    }
                                } catch (error) {
                                    console.error('Error parsing API response, using mock reply:', error);
                                    console.error('Raw response:', data);
                                    // 使用模拟回复作为备用方案
                                    getMockAIReply(message, res);
                                }
                            });
                        });
                        
                        apiReq.on('error', (error) => {
                            console.error('Error calling Alibaba Cloud Tongyi Qianwen API, using mock reply:', error);
                            // 使用模拟回复作为备用方案
                            getMockAIReply(message, res);
                        });
                        
                        apiReq.write(JSON.stringify(requestBody));
                        apiReq.end();
                        console.log('Request sent successfully');
                    } catch (error) {
                        console.error('Unexpected error in Alibaba Cloud Tongyi Qianwen API call, using mock reply:', error);
                        console.error('Error stack:', error.stack);
                        // 使用模拟回复作为备用方案
                        getMockAIReply(message, res);
                    }
                } catch (error) {
                    res.statusCode = 400;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ error: 'Invalid JSON' }));
                }
            });
        } else {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Invalid content type' }));
        }
        return;
    }
    
    // 处理静态文件
    let filePath = '.' + req.url;
    if (filePath === './') {
        filePath = './index.html';
    }
    
    const extname = path.extname(filePath);
    let contentType = 'text/html';
    
    switch (extname) {
        case '.js':
            contentType = 'text/javascript';
            break;
        case '.css':
            contentType = 'text/css';
            break;
        case '.json':
            contentType = 'application/json';
            break;
        case '.png':
            contentType = 'image/png';
            break;
        case '.jpg':
            contentType = 'image/jpg';
            break;
        case '.gif':
            contentType = 'image/gif';
            break;
        case '.svg':
            contentType = 'image/svg+xml';
            break;
    }
    
    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code == 'ENOENT') {
                res.statusCode = 404;
                res.setHeader('Content-Type', 'text/html');
                res.end('<h1>404 Not Found</h1>');
            } else {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'text/html');
                res.end('<h1>500 Internal Server Error</h1>');
            }
        } else {
            res.statusCode = 200;
            res.setHeader('Content-Type', contentType);
            res.end(content, 'utf-8');
        }
    });
});

// 启动服务器
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
    console.log(`Chat API: http://localhost:${PORT}/api/chat`);
    console.log(`Static files: http://localhost:${PORT}/`);
});
