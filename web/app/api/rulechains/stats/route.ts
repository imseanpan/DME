import { NextResponse } from 'next/server';
import { ruleChainService } from '@/lib/services/rulechain.service';

/**
 * GET /api/rulechains/stats - 获取规则链统计信息
 */
export async function GET() {
  try {
    const stats = await ruleChainService.getStats();

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Failed to get stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
