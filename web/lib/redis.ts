import { createClient } from 'redis';

// Redis 配置
const redisConfig = {
  socket: {
    host: 'sh-crs-kzza45yq.sql.tencentcdb.com',
    port: 27433,
  },
  password: '123456Abcd',
};

// 创建 Redis 客户端实例
const redisClient = createClient(redisConfig);

// 错误处理
redisClient.on('error', (err) => {
  console.error('Redis Client Error:', err);
});

// 连接成功日志
redisClient.on('connect', () => {
  console.log('Redis connected successfully');
});

// 连接就绪日志
redisClient.on('ready', () => {
  console.log('Redis client is ready');
});

// 自动连接
let isConnecting = false;

async function connectRedis() {
  if (isConnecting || redisClient.isOpen) {
    return redisClient;
  }

  try {
    isConnecting = true;
    await redisClient.connect();
    console.log('Redis connection established');
  } catch (error) {
    console.error('Failed to connect to Redis:', error);
    throw error;
  } finally {
    isConnecting = false;
  }

  return redisClient;
}

// 获取 Redis 客户端（确保已连接）
export async function getRedisClient() {
  if (!redisClient.isOpen) {
    await connectRedis();
  }
  return redisClient;
}

// 导出客户端实例（用于直接访问）
export { redisClient };

// 优雅关闭
export async function closeRedis() {
  if (redisClient.isOpen) {
    await redisClient.quit();
    console.log('Redis connection closed');
  }
}
