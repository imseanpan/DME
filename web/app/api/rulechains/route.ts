import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { ruleChainService } from '@/lib/services/rulechain.service';

/**
 * GET /api/rulechains - 获取规则链列表
 * Query 参数：
 *   - page: 页码（默认 1）
 *   - size: 每页数量（默认 20）
 *   - keyword: 搜索关键词（可选）
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = Number.parseInt(searchParams.get('page') || '1', 10);
    const size = Number.parseInt(searchParams.get('size') || '20', 10);
    const keyword = searchParams.get('keyword');
    
    // TODO: 从认证会话中获取真实的 userId
    const userId = 'default_user';

    let result: Awaited<ReturnType<typeof ruleChainService.listUserRuleChains>>;
    if (keyword) {
      result = await ruleChainService.searchRuleChains(userId, keyword, page, size);
    } else {
      result = await ruleChainService.listUserRuleChains(userId, page, size);
    }

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Failed to list rulechains:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/rulechains - 创建规则链
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { chainId, data } = body;

    console.log('POST /api/rulechains - Received:', {
      chainId,
      nodesCount: data?.metadata?.nodes?.length,
      firstNodePosition: data?.metadata?.nodes?.[0]?.position,
    });

    if (!chainId || !data) {
      return NextResponse.json(
        { success: false, error: 'Missing chainId or data' },
        { status: 400 }
      );
    }

    // TODO: 从认证会话中获取真实的 userId
    const userId = 'default_user';

    await ruleChainService.saveRuleChain(userId, chainId, data);

    return NextResponse.json({
      success: true,
      message: '规则链保存成功',
      data: { chainId },
    });
  } catch (error) {
    console.error('Failed to save rulechain:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
