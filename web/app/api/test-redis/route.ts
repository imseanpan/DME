import { NextResponse } from 'next/server';
import { getRedisClient } from '@/lib/redis';

export async function GET() {
  try {
    const redis = await getRedisClient();
    
    // 测试 ping
    const pong = await redis.ping();
    
    // 测试设置和获取值
    await redis.set('test:connection', 'success', { EX: 60 });
    const value = await redis.get('test:connection');
    
    return NextResponse.json({
      success: true,
      message: 'Redis 连接成功',
      data: {
        ping: pong,
        testValue: value,
        timestamp: new Date().toISOString(),
      }
    });
  } catch (error) {
    console.error('Redis connection test failed:', error);
    return NextResponse.json({
      success: false,
      message: 'Redis 连接失败',
      error: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
