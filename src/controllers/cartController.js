const { supabase } = require('../config/supabase');

// 模拟商品数据
const mockProducts = [
  { id: 'prod_1', name: '新鲜西红柿', price: 12.99, stock: 100, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20tomatoes&image_size=square', category: '蔬菜' },
  { id: 'prod_2', name: '苹果', price: 8.99, stock: 150, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20apples&image_size=square', category: '水果' },
  { id: 'prod_3', name: '牛肉', price: 59.99, stock: 50, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20beef&image_size=square', category: '肉禽' }
];

// 生成购物车项ID
function generateCartItemId() {
  return `cart_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

// 获取商品信息
function getProductById(productId) {
  return mockProducts.find(product => product.id === productId) || null;
}

// 获取用户购物车
exports.getCart = async (req, res) => {
  try {
    const { userId } = req.user;

    // 从Supabase查询购物车数据
    const { data: cartItems, error: fetchError } = await supabase
      .from('cart')
      .select('id, userid, productid, quantity')
      .eq('userid', userId);

    if (fetchError) {
      console.error('获取购物车失败:', fetchError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '获取购物车失败，请稍后重试' }));
    }

    // 为每个购物车项添加商品信息
    const cartItemsWithProducts = (cartItems || []).map(item => {
      const product = getProductById(item.productId);
      return {
        ...item,
        product: product || null
      };
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ cartItems: cartItemsWithProducts }));
  } catch (error) {
    console.error('获取购物车失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '获取购物车失败，请稍后重试' }));
  }
};

// 添加商品到购物车
exports.addToCart = async (req, res) => {
  try {
    const { userId } = req.user;
    const { productId, quantity = 1 } = req.body;

    // 验证输入
    if (!productId || quantity <= 0) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '商品ID和数量是必需的' }));
    }

    // 检查商品是否存在
    const product = getProductById(productId);
    if (!product) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '商品不存在' }));
    }

    // 检查商品是否有足够库存
    if (product.stock < quantity) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '商品库存不足' }));
    }

    // 检查购物车中是否已有该商品
    const { data: existingItem, error: checkError } = await supabase
      .from('cart')
      .select('id, quantity')
      .eq('userid', userId)
      .eq('productid', productId)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('检查购物车时出错:', checkError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '添加到购物车失败，请稍后重试' }));
    }

    if (existingItem) {
      // 更新数量
      const updatedQuantity = existingItem.quantity + quantity;
      
      const { error: updateError } = await supabase
        .from('cart')
        .update({
          quantity: updatedQuantity
        })
        .eq('id', existingItem.id);

      if (updateError) {
        console.error('更新购物车时出错:', updateError);
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ error: '添加到购物车失败，请稍后重试' }));
      }

      const cartItemWithProduct = {
        id: existingItem.id,
        userid: userId,
        productid: productId,
        quantity: updatedQuantity,
        product
      };

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: '购物车已更新', cartItem: cartItemWithProduct }));
    } else {
      // 添加新商品
      const cartItemId = generateCartItemId();
      
      const { error: insertError } = await supabase
        .from('cart')
        .insert({
          id: cartItemId,
          userid: userId,
          productid: productId,
          quantity
        });

      if (insertError) {
        console.error('添加到购物车时出错:', insertError);
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ error: '添加到购物车失败，请稍后重试' }));
      }

      const cartItemWithProduct = {
        id: cartItemId,
        userid: userId,
        productid: productId,
        quantity,
        product
      };

      res.statusCode = 201;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: '商品已添加到购物车', cartItem: cartItemWithProduct }));
    }
  } catch (error) {
    console.error('添加到购物车失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '添加到购物车失败，请稍后重试' }));
  }
};

// 更新购物车商品数量
exports.updateCartItem = async (req, res) => {
  try {
    const { userId } = req.user;
    const { cartItemId, quantity } = req.body;

    // 验证输入
    if (!cartItemId || quantity <= 0) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '购物车项ID和数量是必需的' }));
    }

    // 检查购物车项是否存在且属于该用户
    const { data: cartItem, error: checkError } = await supabase
      .from('cart')
      .select('id, productid')
      .eq('id', cartItemId)
      .eq('userid', userId)
      .single();

    if (checkError || !cartItem) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '购物车项不存在' }));
    }

    // 检查商品是否有足够库存
    const product = getProductById(cartItem.productid);
    if (!product) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '商品不存在' }));
    }

    if (product.stock < quantity) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '商品库存不足' }));
    }

    // 更新数量
    const { error: updateError } = await supabase
      .from('cart')
      .update({
        quantity
      })
      .eq('id', cartItemId);

    if (updateError) {
      console.error('更新购物车时出错:', updateError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '更新购物车失败，请稍后重试' }));
    }

    const cartItemWithProduct = {
      id: cartItemId,
      userid: userId,
      productid: cartItem.productid,
      quantity,
      product
    };

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: '购物车已更新', cartItem: cartItemWithProduct }));
  } catch (error) {
    console.error('更新购物车失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '更新购物车失败，请稍后重试' }));
  }
};

// 从购物车删除商品
exports.removeFromCart = async (req, res) => {
  try {
    const { userId } = req.user;
    const { cartItemId } = req.body;

    // 验证输入
    if (!cartItemId) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '购物车项ID是必需的' }));
    }

    // 检查购物车项是否存在且属于该用户
    const { data: cartItem, error: checkError } = await supabase
      .from('cart')
      .select('id')
      .eq('id', cartItemId)
      .eq('userid', userId)
      .single();

    if (checkError || !cartItem) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '购物车项不存在' }));
    }

    // 删除购物车项
    const { error: deleteError } = await supabase
      .from('cart')
      .delete()
      .eq('id', cartItemId);

    if (deleteError) {
      console.error('从购物车删除时出错:', deleteError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '从购物车删除失败，请稍后重试' }));
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: '商品已从购物车删除' }));
  } catch (error) {
    console.error('从购物车删除失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '从购物车删除失败，请稍后重试' }));
  }
};

// 清空购物车
exports.clearCart = async (req, res) => {
  try {
    const { userId } = req.user;

    // 删除用户的所有购物车项
    const { error: deleteError } = await supabase
      .from('cart')
      .delete()
      .eq('userid', userId);

    if (deleteError) {
      console.error('清空购物车时出错:', deleteError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '清空购物车失败，请稍后重试' }));
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: '购物车已清空' }));
  } catch (error) {
    console.error('清空购物车失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '清空购物车失败，请稍后重试' }));
  }
};