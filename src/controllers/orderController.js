const { supabase } = require('../config/supabase');

// 模拟商品数据
const mockProducts = [
  { id: 'prod_1', name: '新鲜西红柿', price: 12.99, stock: 100, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20tomatoes&image_size=square', category: '蔬菜' },
  { id: 'prod_2', name: '苹果', price: 8.99, stock: 150, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20apples&image_size=square', category: '水果' },
  { id: 'prod_3', name: '牛肉', price: 59.99, stock: 50, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20beef&image_size=square', category: '肉禽' }
];

// 生成订单ID
function generateOrderId() {
  return `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

// 生成订单项ID
function generateOrderItemId() {
  return `order_item_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

// 获取商品信息
function getProductById(productId) {
  return mockProducts.find(product => product.id === productId) || null;
}

// 创建订单
exports.createOrder = async (req, res) => {
  try {
    const { userId } = req.user;
    const { shippingAddress } = req.body;

    // 验证输入
    if (!shippingAddress) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '收货地址是必需的' }));
    }

    // 获取用户购物车
    const { data: cartItems, error: fetchCartError } = await supabase
      .from('cart')
      .select('id, productId, quantity')
      .eq('userId', userId);

    if (fetchCartError) {
      console.error('获取购物车失败:', fetchCartError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '获取购物车失败，请稍后重试' }));
    }

    if (!cartItems || cartItems.length === 0) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '购物车为空' }));
    }

    // 计算订单总金额
    let totalAmount = 0;
    const orderItems = [];

    for (const item of cartItems) {
      // 检查商品是否有足够库存
      const product = getProductById(item.productId);
      if (!product) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ error: '商品不存在' }));
      }

      if (product.stock < item.quantity) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ error: `${product.name} 库存不足` }));
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        id: generateOrderItemId(),
        orderId: null, // 稍后设置
        productId: item.productId,
        quantity: item.quantity,
        price: product.price
      });

      // 这里应该更新实际的商品库存
      // 由于我们使用的是模拟数据，暂时跳过
    }

    // 创建订单
    const orderId = generateOrderId();
    
    const { data: newOrder, error: insertOrderError } = await supabase
      .from('orders')
      .insert({
        id: orderId,
        userId,
        totalAmount,
        status: 'pending',
        shippingAddress,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .select()
      .single();

    if (insertOrderError) {
      console.error('创建订单失败:', insertOrderError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '创建订单失败，请稍后重试' }));
    }

    // 创建订单项
    for (const item of orderItems) {
      item.orderId = orderId;
      await supabase
        .from('order_items')
        .insert({
          id: item.id,
          orderId: item.orderId,
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          createdAt: new Date(),
          updatedAt: new Date()
        });
    }

    // 清空购物车
    await supabase
      .from('cart')
      .delete()
      .eq('userId', userId);

    // 获取完整的订单信息
    const { data: orderWithItems, error: fetchOrderError } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*)
      `)
      .eq('id', orderId)
      .single();

    // 为订单项添加商品信息
    if (orderWithItems && orderWithItems.order_items) {
      orderWithItems.order_items = orderWithItems.order_items.map(item => ({
        ...item,
        product: getProductById(item.productId)
      }));
    }

    res.statusCode = 201;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: '订单创建成功', order: orderWithItems }));
  } catch (error) {
    console.error('创建订单失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '创建订单失败，请稍后重试' }));
  }
};

// 获取用户订单列表
exports.getOrders = async (req, res) => {
  try {
    const { userId } = req.user;

    const { data: userOrders, error: fetchOrdersError } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*)
      `)
      .eq('userId', userId)
      .order('createdAt', { ascending: false });

    if (fetchOrdersError) {
      console.error('获取订单失败:', fetchOrdersError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '获取订单失败，请稍后重试' }));
    }

    // 为订单项添加商品信息
    const ordersWithProductInfo = (userOrders || []).map(order => ({
      ...order,
      order_items: (order.order_items || []).map(item => ({
        ...item,
        product: getProductById(item.productId)
      }))
    }));

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ orders: ordersWithProductInfo }));
  } catch (error) {
    console.error('获取订单失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '获取订单失败，请稍后重试' }));
  }
};

// 获取订单详情
exports.getOrderById = async (req, res) => {
  try {
    const { userId } = req.user;
    const { orderId } = req.params;

    const { data: order, error: fetchOrderError } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*)
      `)
      .eq('id', orderId)
      .single();

    if (fetchOrderError || !order) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '订单不存在' }));
    }

    // 验证订单是否属于该用户
    if (order.userId !== userId) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '无权访问该订单' }));
    }

    // 为订单项添加商品信息
    if (order.order_items) {
      order.order_items = order.order_items.map(item => ({
        ...item,
        product: getProductById(item.productId)
      }));
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ order }));
  } catch (error) {
    console.error('获取订单详情失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '获取订单详情失败，请稍后重试' }));
  }
};

// 取消订单
exports.cancelOrder = async (req, res) => {
  try {
    const { userId } = req.user;
    const { orderId } = req.params;

    // 查找订单
    const { data: order, error: fetchOrderError } = await supabase
      .from('orders')
      .select('id, userId, status')
      .eq('id', orderId)
      .single();

    if (fetchOrderError || !order) {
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
      return res.end(JSON.stringify({ error: '只能取消待处理的订单' }));
    }

    // 更新订单状态
    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update({
        status: 'cancelled',
        updatedAt: new Date()
      })
      .eq('id', orderId)
      .select()
      .single();

    if (updateError) {
      console.error('取消订单失败:', updateError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '取消订单失败，请稍后重试' }));
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: '订单已取消' }));
  } catch (error) {
    console.error('取消订单失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '取消订单失败，请稍后重试' }));
  }
};

// 更新订单状态（管理员功能）
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    // 验证输入
    if (!status) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '订单状态是必需的' }));
    }

    // 查找订单
    const { data: order, error: fetchOrderError } = await supabase
      .from('orders')
      .select('id')
      .eq('id', orderId)
      .single();

    if (fetchOrderError || !order) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '订单不存在' }));
    }

    // 更新订单状态
    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update({
        status,
        updatedAt: new Date()
      })
      .eq('id', orderId)
      .select()
      .single();

    if (updateError) {
      console.error('更新订单状态失败:', updateError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '更新订单状态失败，请稍后重试' }));
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: '订单状态已更新', order: updatedOrder }));
  } catch (error) {
    console.error('更新订单状态失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '更新订单状态失败，请稍后重试' }));
  }
};