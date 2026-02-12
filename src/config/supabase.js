const { createClient } = require('@supabase/supabase-js');

// 从环境变量获取Supabase连接信息
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// 检查环境变量是否存在
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase connection information is missing. Please check your .env file.');
  process.exit(1);
}

// 创建Supabase客户端
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 创建服务端Supabase客户端（用于需要特权操作的场景）
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

module.exports = {
  supabase,
  supabaseAdmin
};
