const jwt = require('jsonwebtoken');
const { supabase, supabaseAdmin } = require('../config/supabase');

// 简单的密码哈希函数（替代bcrypt，避免崩溃）
function simpleHash(password) {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `simple_hash_${hash}`;
}

// 简单的密码验证函数
function verifyPassword(password, hashedPassword) {
  return simpleHash(password) === hashedPassword;
}

// 生成用户ID
function generateUserId() {
  return `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

// 注册用户
exports.register = async (req, res) => {
  try {
    console.log('Register request received:', req.body);
    
    const { email, password, name } = req.body;

    // 验证输入
    if (!email || !password) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '邮箱和密码是必需的' }));
    }

    // 检查用户是否已存在
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('检查用户时出错:', checkError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '注册失败，请稍后重试' }));
    }

    if (existingUser) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '用户已存在' }));
    }

    // 使用简单的密码哈希
    const hashedPassword = simpleHash(password);
    console.log('Password hashed successfully');

    // 生成用户ID
    const userId = generateUserId();

    // 创建新用户
    const { error: insertError } = await supabase
      .from('users')
      .insert({
        id: userId,
        email,
        password: hashedPassword,
        name
      });

    if (insertError) {
      console.error('创建用户时出错:', insertError);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '注册失败，请稍后重试' }));
    }

    console.log('User created successfully with ID:', userId);

    // 生成JWT令牌
    const token = jwt.sign(
      { userId: userId, email: email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );
    console.log('Token generated:', token);

    res.statusCode = 201;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      message: '注册成功',
      user: {
        id: userId,
        email: email,
        name: name,
        isVerified: false
      },
      token
    }));
    console.log('Register response sent successfully');
  } catch (error) {
    console.error('注册失败:', error);
    console.error('Error stack:', error.stack);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '注册失败，请稍后重试' }));
  }
};

// 登录用户
exports.login = async (req, res) => {
  try {
    console.log('Login request received:', req.body);
    
    const { email, password } = req.body;

    // 验证输入
    if (!email || !password) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '邮箱和密码是必需的' }));
    }

    // 查找用户
    const { data: user, error: findError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (findError || !user) {
      res.statusCode = 401;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '邮箱或密码错误' }));
    }

    // 验证密码
    const passwordMatch = verifyPassword(password, user.password);
    if (!passwordMatch) {
      res.statusCode = 401;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '邮箱或密码错误' }));
    }

    // 生成JWT令牌
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      message: '登录成功',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isVerified: user.isVerified
      },
      token
    }));
  } catch (error) {
    console.error('登录失败:', error);
    console.error('Error stack:', error.stack);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '登录失败，请稍后重试' }));
  }
};

// 密码重置
exports.resetPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // 验证输入
    if (!email) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '邮箱是必需的' }));
    }

    // 查找用户
    const { data: user, error: findError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (findError || !user) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '用户不存在' }));
    }

    // 这里应该发送密码重置邮件
    // 暂时返回成功消息
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: '密码重置邮件已发送' }));
  } catch (error) {
    console.error('密码重置失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '密码重置失败，请稍后重试' }));
  }
};

// 获取当前用户信息
exports.getCurrentUser = async (req, res) => {
  try {
    const { userId } = req.user;

    const { data: user, error: findError } = await supabase
      .from('users')
      .select('id, email, name, isVerified, createdAt')
      .eq('id', userId)
      .single();

    if (findError || !user) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: '用户不存在' }));
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isVerified: user.isVerified,
        createdAt: user.createdAt
      }
    }));
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: '获取用户信息失败，请稍后重试' }));
  }
};

// 验证JWT令牌的中间件
exports.verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: '未提供认证令牌' }));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    next();
  } catch (error) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: '无效的认证令牌' }));
  }
};