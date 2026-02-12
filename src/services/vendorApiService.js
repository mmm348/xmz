const https = require('https');
const config = require('../config/config');
const Logger = require('../utils/logger');

// 厂商API调用服务
class VendorApiService {
    constructor() {
        this.vendors = config.vendors;
    }
    
    // 调用厂商API
    async callVendorApi(vendorName, message, options = {}) {
        try {
            const vendorConfig = this.vendors[vendorName];
            
            if (!vendorConfig) {
                throw new Error(`Vendor ${vendorName} not configured`);
            }
            
            if (!vendorConfig.apiKey) {
                throw new Error(`API key not configured for vendor ${vendorName}`);
            }
            
            Logger.info(`Calling ${vendorName} API`, {
                message: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
                vendor: vendorName
            });
            
            // 根据厂商名称调用不同的API
            switch (vendorName) {
                case 'alibaba':
                    return await this.callAlibabaApi(vendorConfig, message, options);
                case 'apimart':
                    return await this.callApimartApi(vendorConfig, message, options);
                case 'otherVendor':
                    return await this.callOtherVendorApi(vendorConfig, message, options);
                default:
                    throw new Error(`Vendor ${vendorName} not supported`);
            }
        } catch (error) {
            Logger.error(`Error calling ${vendorName} API`, {
                error: error.message,
                stack: error.stack
            });
            throw error;
        }
    }
    
    // 调用阿里云通义千问API
    async callAlibabaApi(vendorConfig, message, options = {}) {
        return new Promise((resolve, reject) => {
            // 构建请求体
            const requestBody = {
                model: vendorConfig.model,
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
                    temperature: options.temperature || 0.7
                }
            };
            
            // 解析URL
            const url = new URL(vendorConfig.endpoint);
            
            // 构建请求选项
            const reqOptions = {
                hostname: url.hostname,
                path: url.pathname + url.search,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${vendorConfig.apiKey}`
                }
            };
            
            Logger.debug('Alibaba API request options', reqOptions);
            Logger.debug('Alibaba API request body', requestBody);
            
            // 发送请求
            Logger.info('Sending request to Alibaba API', {
                hostname: reqOptions.hostname,
                path: reqOptions.path,
                method: reqOptions.method
            });
            
            const req = https.request(reqOptions, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    Logger.info('Received response from Alibaba API', {
                        statusCode: res.statusCode,
                        headers: res.headers
                    });
                    
                    Logger.debug('Alibaba API response data', {
                        data: data
                    });
                    
                    try {
                        const result = JSON.parse(data);
                        
                        Logger.debug('Parsed Alibaba API response', {
                            result: result
                        });
                        
                        if (res.statusCode !== 200) {
                            Logger.error('Alibaba API error', {
                                statusCode: res.statusCode,
                                error: result.error || result.message || 'Unknown error',
                                result: result
                            });
                            reject(new Error(`API error: ${result.error || result.message || 'Unknown error'}`));
                            return;
                        }
                        
                        if (result.output && result.output.text) {
                            resolve({
                                reply: result.output.text,
                                vendor: 'alibaba',
                                originalResponse: result
                            });
                        } else {
                            Logger.error('Invalid Alibaba API response format', {
                                result: result
                            });
                            reject(new Error('Invalid response format'));
                        }
                    } catch (error) {
                        Logger.error('Error parsing Alibaba API response', {
                            error: error.message,
                            stack: error.stack,
                            rawData: data
                        });
                        reject(new Error(`Error parsing response: ${error.message}`));
                    }
                });
            });
            
            req.on('error', (error) => {
                reject(new Error(`Request error: ${error.message}`));
            });
            
            // 写入请求体
            req.write(JSON.stringify(requestBody));
            req.end();
        });
    }
    
    // 调用apimart API
    async callApimartApi(vendorConfig, message, options = {}) {
        return new Promise((resolve, reject) => {
            // 构建请求体
            const requestBody = {
                model: vendorConfig.model,
                messages: [
                    {
                        role: 'system',
                        content: '你是一个专业的AI助手。'
                    },
                    {
                        role: 'user',
                        content: message
                    }
                ],
                temperature: options.temperature || 0.7
            };
            
            // 解析URL
            const url = new URL(vendorConfig.endpoint);
            
            // 构建请求选项
            const reqOptions = {
                hostname: url.hostname,
                path: url.pathname + url.search,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${vendorConfig.apiKey}`
                }
            };
            
            Logger.info('Sending request to Apimart API', {
                hostname: reqOptions.hostname,
                path: reqOptions.path,
                method: reqOptions.method
            });
            
            Logger.debug('Apimart API request options', reqOptions);
            Logger.debug('Apimart API request body', requestBody);
            
            // 发送请求
            const req = https.request(reqOptions, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    Logger.info('Received response from Apimart API', {
                        statusCode: res.statusCode,
                        headers: res.headers
                    });
                    
                    Logger.debug('Apimart API response data', {
                        data: data
                    });
                    
                    try {
                        const result = JSON.parse(data);
                        
                        Logger.debug('Parsed Apimart API response', {
                            result: result
                        });
                        
                        if (res.statusCode !== 200) {
                            Logger.error('Apimart API error', {
                                statusCode: res.statusCode,
                                error: result.error || result.message || 'Unknown error',
                                result: result
                            });
                            reject(new Error(`API error: ${result.error || result.message || 'Unknown error'}`));
                            return;
                        }
                        
                        // 根据Apimart API的响应格式解析
                        if (result.choices && result.choices[0] && result.choices[0].message) {
                            resolve({
                                reply: result.choices[0].message.content,
                                vendor: 'apimart',
                                originalResponse: result
                            });
                        } else {
                            Logger.error('Invalid Apimart API response format', {
                                result: result
                            });
                            reject(new Error('Invalid response format'));
                        }
                    } catch (error) {
                        Logger.error('Error parsing Apimart API response', {
                            error: error.message,
                            stack: error.stack,
                            rawData: data
                        });
                        reject(new Error(`Error parsing response: ${error.message}`));
                    }
                });
            });
            
            req.on('error', (error) => {
                Logger.error('Request error to Apimart API', {
                    error: error.message,
                    stack: error.stack
                });
                reject(new Error(`Request error: ${error.message}`));
            });
            
            // 写入请求体
            req.write(JSON.stringify(requestBody));
            req.end();
        });
    }
    
    // 调用其他厂商API
    async callOtherVendorApi(vendorConfig, message, options = {}) {
        return new Promise((resolve, reject) => {
            // 构建请求体（根据其他厂商的API格式）
            const requestBody = {
                model: vendorConfig.model,
                messages: [
                    {
                        role: 'user',
                        content: message
                    }
                ],
                temperature: options.temperature || 0.7
            };
            
            // 解析URL
            const url = new URL(vendorConfig.endpoint);
            
            // 构建请求选项
            const reqOptions = {
                hostname: url.hostname,
                path: url.pathname + url.search,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${vendorConfig.apiKey}`
                }
            };
            
            Logger.debug('Other vendor API request options', reqOptions);
            Logger.debug('Other vendor API request body', requestBody);
            
            // 发送请求
            const req = https.request(reqOptions, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    Logger.debug('Other vendor API response', {
                        statusCode: res.statusCode,
                        headers: res.headers,
                        data: data
                    });
                    
                    try {
                        const result = JSON.parse(data);
                        
                        if (res.statusCode !== 200) {
                            reject(new Error(`API error: ${result.error || 'Unknown error'}`));
                            return;
                        }
                        
                        // 根据其他厂商的响应格式解析
                        if (result.choices && result.choices[0] && result.choices[0].message) {
                            resolve({
                                reply: result.choices[0].message.content,
                                vendor: 'otherVendor',
                                originalResponse: result
                            });
                        } else {
                            reject(new Error('Invalid response format'));
                        }
                    } catch (error) {
                        reject(new Error(`Error parsing response: ${error.message}`));
                    }
                });
            });
            
            req.on('error', (error) => {
                reject(new Error(`Request error: ${error.message}`));
            });
            
            // 写入请求体
            req.write(JSON.stringify(requestBody));
            req.end();
        });
    }
}

module.exports = new VendorApiService();