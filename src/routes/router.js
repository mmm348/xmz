const Logger = require('../utils/logger');
const fs = require('fs');
const path = require('path');

// 静态文件类型映射
const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.json': 'application/json'
};

// 尝试导入控制器，添加错误处理
let ChatController;
let AuthController;
let CartController;
let OrderController;
let PaymentController;

try {
    ChatController = require('../controllers/chatController');
    Logger.info('ChatController loaded successfully');
} catch (error) {
    Logger.error('Failed to load ChatController:', error);
    ChatController = {
        healthCheck: (req, res) => {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ status: 'ok' }));
        },
        handleChatRequest: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Chat controller not available' }));
        }
    };
}

try {
    AuthController = require('../controllers/authController');
    Logger.info('AuthController loaded successfully');
} catch (error) {
    Logger.error('Failed to load AuthController:', error);
    AuthController = {
        register: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Auth controller not available' }));
        },
        login: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Auth controller not available' }));
        },
        resetPassword: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Auth controller not available' }));
        },
        getCurrentUser: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Auth controller not available' }));
        },
        verifyToken: (req, res, next) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Auth controller not available' }));
        }
    };
}

try {
    CartController = require('../controllers/cartController');
    Logger.info('CartController loaded successfully');
} catch (error) {
    Logger.error('Failed to load CartController:', error);
    CartController = {
        getCart: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Cart controller not available' }));
        },
        addToCart: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Cart controller not available' }));
        },
        updateCartItem: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Cart controller not available' }));
        },
        removeFromCart: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Cart controller not available' }));
        },
        clearCart: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Cart controller not available' }));
        }
    };
}

try {
    OrderController = require('../controllers/orderController');
    Logger.info('OrderController loaded successfully');
} catch (error) {
    Logger.error('Failed to load OrderController:', error);
    OrderController = {
        getOrders: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Order controller not available' }));
        },
        createOrder: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Order controller not available' }));
        },
        getOrderById: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Order controller not available' }));
        },
        cancelOrder: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Order controller not available' }));
        },
        updateOrderStatus: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Order controller not available' }));
        }
    };
}

try {
    PaymentController = require('../controllers/paymentController');
    Logger.info('PaymentController loaded successfully');
} catch (error) {
    Logger.error('Failed to load PaymentController:', error);
    PaymentController = {
        createPaymentIntent: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Payment controller not available' }));
        },
        handlePaymentSuccess: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Payment controller not available' }));
        },
        handlePaymentFailure: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Payment controller not available' }));
        },
        getPaymentHistory: (req, res) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Payment controller not available' }));
        }
    };
}

// 静态文件处理函数
function serveStaticFile(req, res, filePath) {
    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';
    
    // 构建完整的文件路径
    const fullPath = path.join(__dirname, '..', '..', filePath);
    
    fs.readFile(fullPath, (error, content) => {
        if (error) {
            if (error.code == 'ENOENT') {
                // 文件不存在
                res.statusCode = 404;
                res.setHeader('Content-Type', 'text/html');
                res.end('<h1>404 Not Found</h1>', 'utf-8');
            } else {
                // 服务器错误
                res.statusCode = 500;
                res.setHeader('Content-Type', 'text/html');
                res.end('<h1>500 Internal Server Error</h1>', 'utf-8');
            }
        } else {
            // 文件存在，返回文件内容
            res.statusCode = 200;
            res.setHeader('Content-Type', contentType);
            res.end(content, 'utf-8');
        }
    });
}

// 路由处理函数
function handleRequest(req, res, next) {
    try {
        // 解析请求路径
        const requestPath = req.url.split('?')[0];
        const method = req.method;
        
        Logger.debug('Request received', {
            path: requestPath,
            method: method,
            headers: req.headers
        });
        
        // 检查是否是静态文件请求
        const staticExtensions = ['.html', '.css', '.js', '.png', '.jpg', '.gif', '.svg', '.json'];
        const extname = path.extname(requestPath);
        
        if (staticExtensions.includes(extname)) {
            // 处理静态文件请求
            serveStaticFile(req, res, requestPath);
            return;
        }
        
        // 路由匹配
        if (requestPath === '/api/health' && method === 'GET') {
            // 健康检查
            ChatController.healthCheck(req, res);
        } else if (requestPath === '/api/chat' && method === 'POST') {
            // 聊天请求
            ChatController.handleChatRequest(req, res);
        } else if (requestPath === '/api/auth/register' && method === 'POST') {
            // 注册
            AuthController.register(req, res);
        } else if (requestPath === '/api/auth/login' && method === 'POST') {
            // 登录
            AuthController.login(req, res);
        } else if (requestPath === '/api/auth/reset-password' && method === 'POST') {
            // 密码重置
            AuthController.resetPassword(req, res);
        } else if (requestPath === '/api/auth/me' && method === 'GET') {
            // 获取当前用户信息
            AuthController.verifyToken(req, res, () => {
                AuthController.getCurrentUser(req, res);
            });
        } else if (requestPath === '/api/cart' && method === 'GET') {
            // 获取购物车
            AuthController.verifyToken(req, res, () => {
                CartController.getCart(req, res);
            });
        } else if (requestPath === '/api/cart/add' && method === 'POST') {
            // 添加商品到购物车
            AuthController.verifyToken(req, res, () => {
                CartController.addToCart(req, res);
            });
        } else if (requestPath === '/api/cart/update' && method === 'POST') {
            // 更新购物车商品数量
            AuthController.verifyToken(req, res, () => {
                CartController.updateCartItem(req, res);
            });
        } else if (requestPath === '/api/cart/remove' && method === 'POST') {
            // 从购物车删除商品
            AuthController.verifyToken(req, res, () => {
                CartController.removeFromCart(req, res);
            });
        } else if (requestPath === '/api/cart/clear' && method === 'POST') {
            // 清空购物车
            AuthController.verifyToken(req, res, () => {
                CartController.clearCart(req, res);
            });
        } else if (requestPath === '/api/orders' && method === 'GET') {
            // 获取订单列表
            AuthController.verifyToken(req, res, () => {
                OrderController.getOrders(req, res);
            });
        } else if (requestPath === '/api/orders' && method === 'POST') {
            // 创建订单
            AuthController.verifyToken(req, res, () => {
                OrderController.createOrder(req, res);
            });
        } else if (requestPath.match(/^\/api\/orders\/[^/]+$/) && method === 'GET') {
            // 获取订单详情
            const orderId = requestPath.split('/')[3];
            req.params = { orderId };
            AuthController.verifyToken(req, res, () => {
                OrderController.getOrderById(req, res);
            });
        } else if (requestPath.match(/^\/api\/orders\/[^/]+\/cancel$/) && method === 'POST') {
            // 取消订单
            const orderId = requestPath.split('/')[3];
            req.params = { orderId };
            AuthController.verifyToken(req, res, () => {
                OrderController.cancelOrder(req, res);
            });
        } else if (requestPath.match(/^\/api\/orders\/[^/]+\/status$/) && method === 'PUT') {
            // 更新订单状态
            const orderId = requestPath.split('/')[3];
            req.params = { orderId };
            AuthController.verifyToken(req, res, () => {
                OrderController.updateOrderStatus(req, res);
            });
        } else if (requestPath === '/api/payment/intent' && method === 'POST') {
            // 创建支付意图
            AuthController.verifyToken(req, res, () => {
                PaymentController.createPaymentIntent(req, res);
            });
        } else if (requestPath === '/api/payment/success' && method === 'POST') {
            // 处理支付成功回调
            AuthController.verifyToken(req, res, () => {
                PaymentController.handlePaymentSuccess(req, res);
            });
        } else if (requestPath === '/api/payment/failure' && method === 'POST') {
            // 处理支付失败回调
            AuthController.verifyToken(req, res, () => {
                PaymentController.handlePaymentFailure(req, res);
            });
        } else if (requestPath === '/api/payment/history' && method === 'GET') {
            // 获取支付历史
            AuthController.verifyToken(req, res, () => {
                PaymentController.getPaymentHistory(req, res);
            });
        } else {
            // 404 处理
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Not Found' }));
        }
    } catch (error) {
        Logger.error('Error in router', {
            error: error.message,
            stack: error.stack
        });
        
        // 调用错误处理中间件
        if (next) {
            next(error);
        } else {
            // 如果没有错误处理中间件，直接返回错误响应
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Internal Server Error' }));
        }
    }
}

module.exports = handleRequest;