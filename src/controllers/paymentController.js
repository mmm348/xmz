// 模拟订单数据（从orderController.js导入）
let orders = [];

// 创建支付意图
exports.createPaymentIntent = async (req, res) => {
  try {
    const { userId } = req.user;
    const { orderId } = req.body;

    // 验证输入
    if (!orderId) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '订单ID是必需的' }));
    }

    // 查找订单
    const order = orders.find(order => order.id === orderId);

    if (!order) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '订单不存在' }));
    }

    // 验证订单是否属于该用户
    if (order.userId !== userId) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '无权操作该订单' }));
    }

    // 检查订单状态
    if (order.status !== 'pending') {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '只能为待处理的订单创建支付' }));
    }

    // 模拟Stripe支付意图
    const paymentIntentId = `pi_${Math.random().toString(36).substr(2, 9)}`;
    const clientSecret = `cs_test_${Math.random().toString(36).substr(2, 9)}`;

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      clientSecret: clientSecret,
      paymentIntentId: paymentIntentId
    }));
  } catch (error) {
    console.error('创建支付意图失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '创建支付意图失败，请稍后重试' }));
  }
};

// 处理支付成功回调
exports.handlePaymentSuccess = async (req, res) => {
  try {
    const { paymentIntentId, orderId } = req.body;

    // 验证输入
    if (!paymentIntentId || !orderId) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '支付意图ID和订单ID是必需的' }));
    }

    // 查找订单
    const order = orders.find(order => order.id === orderId);

    if (!order) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '订单不存在' }));
    }

    // 更新订单状态
    order.status = 'paid';
    order.paymentId = paymentIntentId;
    order.updatedAt = new Date();

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: '支付成功', order: order }));
  } catch (error) {
    console.error('处理支付成功回调失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '处理支付成功回调失败，请稍后重试' }));
  }
};

// 处理支付失败回调
exports.handlePaymentFailure = async (req, res) => {
  try {
    const { paymentIntentId, orderId, error } = req.body;

    // 验证输入
    if (!paymentIntentId || !orderId) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '支付意图ID和订单ID是必需的' }));
    }

    // 查找订单
    const order = orders.find(order => order.id === orderId);

    if (!order) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '订单不存在' }));
    }

    // 更新订单状态
    order.status = 'payment_failed';
    order.paymentId = paymentIntentId;
    order.updatedAt = new Date();

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: '支付失败', order: order, error }));
  } catch (error) {
    console.error('处理支付失败回调失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '处理支付失败回调失败，请稍后重试' }));
  }
};

// 获取支付历史
exports.getPaymentHistory = async (req, res) => {
  try {
    const { userId } = req.user;

    // 获取用户的所有订单
    const payments = orders
      .filter(order => order.userId === userId && ['paid', 'shipping', 'delivered'].includes(order.status))
      .sort((a, b) => b.createdAt - a.createdAt);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ payments: payments }));
  } catch (error) {
    console.error('获取支付历史失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '获取支付历史失败，请稍后重试' }));
  }
};