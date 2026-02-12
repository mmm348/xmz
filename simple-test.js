const https = require('https');

// 直接测试API调用
function testApiCall() {
    console.log('Testing API call...');
    
    // 构建请求体
    const requestBody = {
        model: 'qwen-turbo',
        input: {
            messages: [
                {
                    role: 'user',
                    content: '你好'
                }
            ]
        },
        parameters: {
            result_format: 'text',
            temperature: 0.7
        }
    };
    
    // 构建请求选项
    const options = {
        hostname: 'ark.cn-beijing.volces.com',
        path: '/api/v3/chat/completions',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer bce-v3/ALTAK-Dnw9jYRpTD1TpNK1IMx8W/e572aae3988bdb795c95506ec833c61ec38f204e'
        }
    };
    
    console.log('Request options:', options);
    console.log('Request body:', requestBody);
    
    // 发送请求
    const req = https.request(options, (res) => {
        console.log('Response status code:', res.statusCode);
        console.log('Response headers:', res.headers);
        
        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });
        
        res.on('end', () => {
            console.log('Response data:', data);
            
            try {
                const result = JSON.parse(data);
                console.log('Parsed result:', result);
            } catch (error) {
                console.error('Error parsing response:', error);
            }
        });
    });
    
    req.on('error', (error) => {
        console.error('Request error:', error);
    });
    
    // 写入请求体
    req.write(JSON.stringify(requestBody));
    req.end();
}

// 运行测试
testApiCall();
