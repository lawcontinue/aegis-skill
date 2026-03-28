/**
 * Aegis Skill - 成本聚合器
 *
 * 作者: 雅典娜 📊（量化专家）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: 多维度成本统计聚合
 */

import { CostTracker, CostStats } from './cost-tracker';
import { ConfigManager } from './config';

/**
 * 聚合维度
 */
export type AggregationDimension =
  | 'model'
  | 'time'
  | 'task'
  | 'priority'
  | 'latency';

/**
 * 聚合结果
 */
export interface AggregationResult {
  /** 维度 */
  dimension: AggregationDimension;

  /** 分组数据 */
  groups: Record<string, AggregationGroup>;

  /** 总计 */
  total: {
    cost: number;
    calls: number;
    tokens: number;
  };
}

/**
 * 聚合组
 */
export interface AggregationGroup {
  /** 成本 */
  cost: number;

  /** 调用次数 */
  calls: number;

  /** tokens */
  tokens: number;

  /** 占比 */
  percentage: number;

  /** 平均值 */
  avg: {
    cost: number;
    tokens: number;
    latency: number;
  };
}

/**
 * 时间聚合粒度
 */
export type TimeGranularity = 'hour' | 'day' | 'week' | 'month';

/**
 * 成本聚合器
 */
export class CostAggregator {
  constructor(
    private costTracker: CostTracker,
    private config: ConfigManager
  ) {}

  /**
   * 按模型聚合
   */
  async aggregateByModel(): Promise<AggregationResult> {
    const stats = await this.costTracker.getStats();
    const groups: Record<string, AggregationGroup> = {};

    let totalCost = 0;
    let totalCalls = 0;
    let totalTokens = 0;

    // 计算总数
    Object.values(stats.byModel).forEach(modelStats => {
      totalCost += modelStats.cost;
      totalCalls += modelStats.calls;
      totalTokens += modelStats.tokens;
    });

    // 计算每组数据和占比
    Object.entries(stats.byModel).forEach(([model, modelStats]) => {
      const modelConfig = this.config.getModel(model);

      groups[model] = {
        cost: modelStats.cost,
        calls: modelStats.calls,
        tokens: modelStats.tokens,
        percentage: (modelStats.cost / totalCost) * 100,
        avg: {
          cost: modelStats.avgCost,
          tokens: modelStats.tokens / modelStats.calls,
          latency: modelStats.avgLatency
        }
      };
    });

    return {
      dimension: 'model',
      groups,
      total: {
        cost: totalCost,
        calls: totalCalls,
        tokens: totalTokens
      }
    };
  }

  /**
   * 按时间聚合
   */
  async aggregateByTime(granularity: TimeGranularity = 'day'): Promise<AggregationResult> {
    const calls = await this.costTracker.getHistory(10000); // 获取所有记录
    const groups: Record<string, AggregationGroup> = {};

    let totalCost = 0;
    let totalCalls = 0;
    let totalTokens = 0;

    // 分组
    calls.forEach(call => {
      const key = this.getTimeKey(call.timestamp, granularity);

      if (!groups[key]) {
        groups[key] = {
          cost: 0,
          calls: 0,
          tokens: 0,
          percentage: 0,
          avg: {
            cost: 0,
            tokens: 0,
            latency: 0
          }
        };
      }

      const group = groups[key];
      group.cost += call.cost;
      group.calls++;
      group.tokens += call.totalTokens;

      totalCost += call.cost;
      totalCalls++;
      totalTokens += call.totalTokens;
    });

    // 计算平均值和占比
    Object.values(groups).forEach(group => {
      group.percentage = (group.cost / totalCost) * 100;
      group.avg.cost = group.cost / group.calls;
      group.avg.tokens = group.tokens / group.calls;
    });

    return {
      dimension: 'time',
      groups,
      total: {
        cost: totalCost,
        calls: totalCalls,
        tokens: totalTokens
      }
    };
  }

  /**
   * 按任务类型聚合
   */
  async aggregateByTask(): Promise<AggregationResult> {
    const calls = await this.costTracker.getHistory(10000);
    const groups: Record<string, AggregationGroup> = {};

    let totalCost = 0;
    let totalCalls = 0;
    let totalTokens = 0;

    // 分组
    calls.forEach(call => {
      const task = call.metadata?.task || 'unknown';

      if (!groups[task]) {
        groups[task] = {
          cost: 0,
          calls: 0,
          tokens: 0,
          percentage: 0,
          avg: {
            cost: 0,
            tokens: 0,
            latency: 0
          }
        };
      }

      const group = groups[task];
      group.cost += call.cost;
      group.calls++;
      group.tokens += call.totalTokens;

      totalCost += call.cost;
      totalCalls++;
      totalTokens += call.totalTokens;
    });

    // 计算平均值和占比
    Object.values(groups).forEach(group => {
      group.percentage = (group.cost / totalCost) * 100;
      group.avg.cost = group.cost / group.calls;
      group.avg.tokens = group.tokens / group.calls;
      // TODO: 计算平均延迟
    });

    return {
      dimension: 'task',
      groups,
      total: {
        cost: totalCost,
        calls: totalCalls,
        tokens: totalTokens
      }
    };
  }

  /**
   * 按优先级聚合
   */
  async aggregateByPriority(): Promise<AggregationResult> {
    const calls = await this.costTracker.getHistory(10000);
    const groups: Record<string, AggregationGroup> = {};

    let totalCost = 0;
    let totalCalls = 0;
    let totalTokens = 0;

    // 分组
    calls.forEach(call => {
      const priority = call.metadata?.userPriority || 'balanced';

      if (!groups[priority]) {
        groups[priority] = {
          cost: 0,
          calls: 0,
          tokens: 0,
          percentage: 0,
          avg: {
            cost: 0,
            tokens: 0,
            latency: 0
          }
        };
      }

      const group = groups[priority];
      group.cost += call.cost;
      group.calls++;
      group.tokens += call.totalTokens;

      totalCost += call.cost;
      totalCalls++;
      totalTokens += call.totalTokens;
    });

    // 计算平均值和占比
    Object.values(groups).forEach(group => {
      group.percentage = (group.cost / totalCost) * 100;
      group.avg.cost = group.cost / group.calls;
      group.avg.tokens = group.tokens / group.calls;
    });

    return {
      dimension: 'priority',
      groups,
      total: {
        cost: totalCost,
        calls: totalCalls,
        tokens: totalTokens
      }
    };
  }

  /**
   * 获取时间键
   */
  private getTimeKey(timestamp: number, granularity: TimeGranularity): string {
    const date = new Date(timestamp);

    switch (granularity) {
      case 'hour':
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
          date.getDate()
        ).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:00`;

      case 'day':
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
          date.getDate()
        ).padStart(2, '0')}`;

      case 'week':
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        return `${weekStart.getFullYear()}-W${this.getWeekNumber(weekStart)}`;

      case 'month':
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      default:
        return date.toISOString();
    }
  }

  /**
   * 获取周数
   */
  private getWeekNumber(date: Date): number {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  }
}
