import { getRedisClient } from '../redis';
import type { RuleChain } from '../stores/flowEditorStore';

/**
 * 规则链元数据
 */
export interface RuleChainMeta {
  id: string;
  name: string;
  root: boolean;
  disabled: boolean;
  updateTime: string;
  owner: string;
}

/**
 * 规则链服务
 */
export class RuleChainService {
  /**
   * 保存规则链
   */
  async saveRuleChain(userId: string, chainId: string, data: RuleChain): Promise<void> {
    const redis = await getRedisClient();
    const key = `rulechain:${chainId}`;
    const indexKey = `user:${userId}:rulechains`;
    const now = new Date().toISOString();

    // 使用 multi 事务保证原子性
    await redis
      .multi()
      .hSet(key, {
        data: JSON.stringify(data),
        name: data.ruleChain.name,
        root: data.ruleChain.root.toString(),
        disabled: 'false',
        updateTime: now,
        owner: userId,
      })
      .zAdd(indexKey, { score: Date.now(), value: chainId })
      .incr('global:rulechain:count')
      .exec();
  }

  /**
   * 获取规则链
   */
  async getRuleChain(chainId: string): Promise<RuleChain | null> {
    const redis = await getRedisClient();
    const key = `rulechain:${chainId}`;

    const dataStr = await redis.hGet(key, 'data');
    if (!dataStr) {
      return null;
    }

    return JSON.parse(dataStr);
  }

  /**
   * 获取规则链元数据
   */
  async getRuleChainMeta(chainId: string): Promise<RuleChainMeta | null> {
    const redis = await getRedisClient();
    const key = `rulechain:${chainId}`;

    const data = await redis.hGetAll(key);
    if (!data || Object.keys(data).length === 0) {
      return null;
    }

    return {
      id: chainId,
      name: data.name || '',
      root: data.root === 'true',
      disabled: data.disabled === 'true',
      updateTime: data.updateTime || new Date().toISOString(),
      owner: data.owner || '',
    };
  }

  /**
   * 获取用户的规则链列表（分页）
   */
  async listUserRuleChains(
    userId: string,
    page = 1,
    size = 20
  ): Promise<{ list: RuleChainMeta[]; total: number }> {
    const redis = await getRedisClient();
    const indexKey = `user:${userId}:rulechains`;

    // 获取总数
    const total = await redis.zCard(indexKey);

    // 按更新时间倒序获取（最新的在前）
    const start = (page - 1) * size;
    const end = start + size - 1;
    const chainIds = await redis.zRange(indexKey, start, end, { REV: true });

    if (chainIds.length === 0) {
      return { list: [], total };
    }

    // 批量获取元数据
    const pipeline = redis.multi();
    for (const id of chainIds) {
      pipeline.hGetAll(`rulechain:${id}`);
    }

    const results = await pipeline.exec();
    
    const list: RuleChainMeta[] = [];
    for (let i = 0; i < results.length; i++) {
      const data = results[i] as unknown as Record<string, string>;
      if (data && Object.keys(data).length > 0 && chainIds[i]) {
        list.push({
          id: chainIds[i]!,
          name: data.name || '',
          root: data.root === 'true',
          disabled: data.disabled === 'true',
          updateTime: data.updateTime || new Date().toISOString(),
          owner: data.owner || '',
        });
      }
    }

    return { list, total };
  }

  /**
   * 搜索规则链
   */
  async searchRuleChains(
    userId: string,
    keyword: string,
    page = 1,
    size = 20
  ): Promise<{ list: RuleChainMeta[]; total: number }> {
    const redis = await getRedisClient();
    const indexKey = `user:${userId}:rulechains`;

    // 获取所有规则链ID
    const allChainIds = await redis.zRange(indexKey, 0, -1);

    if (allChainIds.length === 0) {
      return { list: [], total: 0 };
    }

    // 批量获取名称进行过滤
    const pipeline = redis.multi();
    for (const id of allChainIds) {
      pipeline.hGet(`rulechain:${id}`, 'name');
    }

    const names = await pipeline.exec() as unknown as string[];

    // 过滤匹配的规则链
    const matchedIds: string[] = [];
    for (let i = 0; i < allChainIds.length; i++) {
      const name = names[i] || '';
      if (name.toLowerCase().includes(keyword.toLowerCase())) {
        if (allChainIds[i]) matchedIds.push(allChainIds[i]!);
      }
    }

    const total = matchedIds.length;

    // 分页
    const start = (page - 1) * size;
    const end = start + size;
    const pagedIds = matchedIds.slice(start, end);

    if (pagedIds.length === 0) {
      return { list: [], total };
    }

    // 获取完整元数据
    const metaPipeline = redis.multi();
    for (const id of pagedIds) {
      metaPipeline.hGetAll(`rulechain:${id}`);
    }

    const metaResults = await metaPipeline.exec();

    const list: RuleChainMeta[] = [];
    for (let i = 0; i < metaResults.length; i++) {
      const data = metaResults[i] as unknown as Record<string, string>;
      if (data && Object.keys(data).length > 0 && pagedIds[i]) {
        list.push({
          id: pagedIds[i]!,
          name: data.name || '',
          root: data.root === 'true',
          disabled: data.disabled === 'true',
          updateTime: data.updateTime || new Date().toISOString(),
          owner: data.owner || '',
        });
      }
    }

    return { list, total };
  }

  /**
   * 删除规则链
   */
  async deleteRuleChain(userId: string, chainId: string): Promise<void> {
    const redis = await getRedisClient();

    await redis
      .multi()
      .del(`rulechain:${chainId}`)
      .zRem(`user:${userId}:rulechains`, chainId)
      .decr('global:rulechain:count')
      .exec();
  }

  /**
   * 更新规则链状态（启用/禁用）
   */
  async updateRuleChainStatus(chainId: string, disabled: boolean): Promise<void> {
    const redis = await getRedisClient();
    const key = `rulechain:${chainId}`;

    await redis.hSet(key, 'disabled', disabled.toString());
  }

  /**
   * 检查规则链是否存在
   */
  async exists(chainId: string): Promise<boolean> {
    const redis = await getRedisClient();
    return (await redis.exists(`rulechain:${chainId}`)) === 1;
  }

  /**
   * 获取全局统计
   */
  async getStats(): Promise<{ totalChains: number }> {
    const redis = await getRedisClient();
    const count = await redis.get('global:rulechain:count');
    return {
      totalChains: count ? Number.parseInt(count, 10) : 0,
    };
  }
}

// 导出单例
export const ruleChainService = new RuleChainService();
