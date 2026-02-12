const fs = require('fs');
const path = require('path');

// 加载环境变量
function loadEnv() {
    const env = {};
    try {
        const envPath = path.resolve(__dirname, '../../.env');
        const envContent = fs.readFileSync(envPath, 'utf8');
        envContent.split('\n').forEach(line => {
            if (line.trim() && !line.startsWith('#')) {
                const [key, value] = line.split('=').map(item => item.trim());
                env[key] = value;
                // 设置到process.env中
                process.env[key] = value;
            }
        });
        console.log('Environment variables loaded successfully');
    } catch (error) {
        console.log('No .env file found, using default values');
    }
    return env;
}

const env = loadEnv();

// 配置对象
const config = {
    // 服务器配置
    server: {
        port: env.PORT || 3000,
        env: env.NODE_ENV || 'development'
    },
    
    // API配置
    api: {
        timeout: 30000 // 30秒
    },
    
    // 厂商API配置
    vendors: {
        alibaba: {
            apiKey: env.QIANFAN_API_KEY,
            endpoint: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
            model: 'qwen-turbo'
        },
        
        // apimart API
        apimart: {
            apiKey: env.APIMART_API_KEY,
            endpoint: 'https://api.apimart.ai/v1/chat/completions',
            model: 'gpt-4o'
        },
        
        // 可以添加其他厂商的配置
        otherVendor: {
            apiKey: env.OTHER_API_KEY,
            endpoint: 'https://api.othervendor.com/v1/chat',
            model: 'other-model'
        }
    },
    
    // 日志配置
    logger: {
        level: env.LOG_LEVEL || 'debug',
        format: env.LOG_FORMAT || 'json'
    }
};

module.exports = config;