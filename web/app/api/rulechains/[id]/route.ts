import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { ruleChainService } from '@/lib/services/rulechain.service';

/**
 * GET /api/rulechains/[id] - 获取规则链详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const data = await ruleChainService.getRuleChain(id);

    console.log('GET /api/rulechains/[id] - Loaded:', {
      id,
      found: !!data,
      nodesCount: data?.metadata?.nodes?.length,
      firstNodePosition: data?.metadata?.nodes?.[0]?.position,
    });

    if (!data) {
      return NextResponse.json(
        { success: false, error: 'RuleChain not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Failed to get rulechain:', error);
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
 * PUT /api/rulechains/[id] - 更新规则链
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { data } = body;

    if (!data) {
      return NextResponse.json(
        { success: false, error: 'Missing data' },
        { status: 400 }
      );
    }

    // 检查规则链是否存在
    const exists = await ruleChainService.exists(id);
    if (!exists) {
      return NextResponse.json(
        { success: false, error: 'RuleChain not found' },
        { status: 404 }
      );
    }

    // TODO: 从认证会话中获取真实的 userId
    const userId = 'default_user';

    await ruleChainService.saveRuleChain(userId, id, data);

    return NextResponse.json({
      success: true,
      message: '规则链更新成功',
      data: { chainId: id },
    });
  } catch (error) {
    console.error('Failed to update rulechain:', error);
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
 * DELETE /api/rulechains/[id] - 删除规则链
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 检查规则链是否存在
    const exists = await ruleChainService.exists(id);
    if (!exists) {
      return NextResponse.json(
        { success: false, error: 'RuleChain not found' },
        { status: 404 }
      );
    }

    // TODO: 从认证会话中获取真实的 userId
    const userId = 'default_user';

    await ruleChainService.deleteRuleChain(userId, id);

    return NextResponse.json({
      success: true,
      message: '规则链删除成功',
    });
  } catch (error) {
    console.error('Failed to delete rulechain:', error);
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
 * PATCH /api/rulechains/[id] - 更新规则链状态
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { disabled } = body;

    if (typeof disabled !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'Invalid disabled value' },
        { status: 400 }
      );
    }

    await ruleChainService.updateRuleChainStatus(id, disabled);

    return NextResponse.json({
      success: true,
      message: '规则链状态更新成功',
    });
  } catch (error) {
    console.error('Failed to update rulechain status:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
