const { createClient } = require('@supabase/supabase-js')

// 尝试加载不同的环境文件
require('dotenv').config({ path: '.env.local' })
require('dotenv').config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

console.log('Environment files loaded:')
console.log('- .env.local exists:', require('fs').existsSync('.env.local'))
console.log('- .env exists:', require('fs').existsSync('.env'))
console.log('')
console.log('Supabase URL:', supabaseUrl)
console.log('Service Role Key exists:', !!supabaseKey)
console.log('Service Role Key length:', supabaseKey ? supabaseKey.length : 0)

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function testConnection() {
  try {
    // 测试连接
    const { data, error } = await supabase.storage.listBuckets()
    
    if (error) {
      console.error('❌ Supabase connection failed:', error.message)
    } else {
      console.log('✅ Supabase connection successful')
      console.log('Available buckets:', data.map(b => b.name))
    }
  } catch (err) {
    console.error('❌ Connection test failed:', err.message)
  }
}

testConnection()
