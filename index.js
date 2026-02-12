const Logger = require('./src/utils/logger');

// 启动服务器
Logger.info('Starting server...');

// 导入服务器
require('./src/server');
