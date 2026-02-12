const http = require('http');
const fs = require('fs');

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
        console.log('Health check request received');
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ status: 'ok' }));
        return;
    }
    
    // 处理聊天请求
    if (req.url === '/api/chat' && req.method === 'POST') {
        console.log('===== Chat Request Received =====');
        console.log('Headers:', req.headers);
        
        if (req.headers['content-type'] === 'application/json') {
            let body = '';
            req.on('data', chunk => {
                body += chunk;
            });
            req.on('end', () => {
                console.log('Request Body:', body);
                try {
                    const { message } = JSON.parse(body);
                    console.log('Parsed Message:', message);
                    
                    if (!message) {
                        res.statusCode = 400;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ error: 'Message is required' }));
                        return;
                    }
                    
                    // 模拟回复
                    const reply = '您好！我是AI客服助手，有什么可以帮助您的吗？';
                    console.log('Generated reply:', reply);
                    
                    res.statusCode = 200;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ reply }));
                    console.log('Chat request processed successfully');
                } catch (error) {
                    console.error('Error parsing JSON:', error);
                    res.statusCode = 400;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ error: 'Invalid JSON' }));
                }
            });
        } else {
            console.error('Invalid content type:', req.headers['content-type']);
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Invalid content type' }));
        }
        return;
    }
    
    // 处理静态文件
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html');
    res.end('<h1>404 Not Found</h1>');
});

// 启动服务器
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
    console.log(`Chat API: http://localhost:${PORT}/api/chat`);
});