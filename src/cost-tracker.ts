/**
 * Aegis Skill - 成本跟踪器（完整实现）
 *
 * 作者: 雅典娜 📊（量化专家）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: 完整的成本跟踪和统计功能
 */

import { promises as fs } from 'fs';
import * as path from 'path';
import { ConfigManager, ModelConfig } from './config';

/**
 * API 调用记录
 */
export interface APICall {
  /** 调用ID */
  id: string;

  /** 模型 */
  model: string;

  /** 输入tokens */
  inputTokens: number;

  /** 输出tokens */
  outputTokens: number;

  /** 总tokens */
  totalTokens: number;

  /** 成本（美元） */
  cost: number;

  /** 时间戳 */
  timestamp: number;

  /** 延迟（ms） */
  latency: number;

  /** 元数据 */
  metadata?: {
    task?: string;
    recommendationId?: string;
    userPriority?: 'speed' | 'balanced' | 'quality';
  };
}

/**
 * 成本统计
 */
export interface CostStats {
  /** 总成本 */
  totalCost: number;

  /** 总调用次数 */
  totalCalls: number;

  /** 总tokens */
  totalTokens: number;

  /** 按模型统计 */
  byModel: Record<string, ModelCostStats>;

  /** 按时间段统计 */
  byTimePeriod: {
    today: CostSnapshot;
    week: CostSnapshot;
    month: CostSnapshot;
  };

  /** 平均延迟 */
  avgLatency: number;
}

/**
 * 模型成本统计
 */
export interface ModelCostStats {
  /** 调用次数 */
  calls: number;

  /** 总成本 */
  cost: number;

  /** 总tokens */
  tokens: number;

  /** 平均成本 */
  avgCost: number;

  /** 平均延迟 */
  avgLatency: number;
}

/**
 * 成本快照
 */
export interface CostSnapshot {
  /** 成本 */
  cost: number;

  /** 调用次数 */
  calls: number;

  /** tokens */
  tokens: number;
}

/**
 * 成本跟踪器（完整实现）
 */
export class CostTracker {
  public initialized: boolean = false;
  private calls: APICall[] = [];
  private dataPath: string;

  constructor(private config: ConfigManager) {
    this.dataPath = path.join(process.cwd(), 'aegis-cost-data.json');
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    // 加载历史数据
    await this.loadHistoricalData();

    this.initialized = true;
    console.log('✅ 成本跟踪器已初始化');
  }

  async shutdown(): Promise<void> {
    // 保存数据
    await this.saveData();

    this.initialized = false;
    console.log('✅ 成本跟踪器已关闭');
  }

  /**
   * 记录API调用
   */
  async track(call: Omit<APICall, 'id' | 'timestamp' | 'totalTokens' | 'cost'>): Promise<string> {
    const modelConfig = this.config.getModel(call.model);

    if (!modelConfig) {
      throw new Error(`模型 ${call.model} 不存在`);
    }

    // 计算成本
    const inputCost = (call.inputTokens / 1000) * modelConfig.inputCost;
    const outputCost = (call.outputTokens / 1000) * modelConfig.outputCost;
    const totalCost = inputCost + outputCost;

    // 计算总tokens
    const totalTokens = call.inputTokens + call.outputTokens;

    // 构建记录
    const apiCall: APICall = {
      ...call,
      id: this.generateId(),
      timestamp: Date.now(),
      totalTokens,
      cost: totalCost
    };

    // 添加到内存
    this.calls.push(apiCall);

    // 异步保存（不阻塞）
    this.saveData().catch(err => {
      console.error('保存成本数据失败:', err);
    });

    return apiCall.id;
  }

  /**
   * 获取统计
   */
  async getStats(): Promise<CostStats> {
    // 总成本
    const totalCost = this.calls.reduce((sum, call) => sum + call.cost, 0);

    // 总调用次数
    const totalCalls = this.calls.length;

    // 总tokens
    const totalTokens = this.calls.reduce((sum, call) => sum + call.totalTokens, 0);

    // 按模型统计
    const byModel: Record<string, ModelCostStats> = {};

    this.calls.forEach(call => {
      if (!byModel[call.model]) {
        byModel[call.model] = {
          calls: 0,
          cost: 0,
          tokens: 0,
          avgCost: 0,
          avgLatency: 0
        };
      }

      const stats = byModel[call.model];
      stats.calls++;
      stats.cost += call.cost;
      stats.tokens += call.totalTokens;
    });

    // 计算平均值
    Object.keys(byModel).forEach(model => {
      const stats = byModel[model];
      stats.avgCost = stats.cost / stats.calls;
      stats.avgLatency = this.calls
        .filter(c => c.model === model)
        .reduce((sum, c) => sum + c.latency, 0) / stats.calls;
    });

    // 按时间段统计
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    const byTimePeriod = {
      today: this.getSnapshot(now - day),
      week: this.getSnapshot(now - 7 * day),
      month: this.getSnapshot(now - 30 * day)
    };

    // 平均延迟
    const avgLatency = this.calls.reduce((sum, call) => sum + call.latency, 0) / this.calls.length;

    return {
      totalCost,
      totalCalls,
      totalTokens,
      byModel,
      byTimePeriod,
      avgLatency
    };
  }

  /**
   * 获取快照
   */
  private getSnapshot(since: number): CostSnapshot {
    const recentCalls = this.calls.filter(call => call.timestamp > since);

    return {
      cost: recentCalls.reduce((sum, call) => sum + call.cost, 0),
      calls: recentCalls.length,
      tokens: recentCalls.reduce((sum, call) => sum + call.totalTokens, 0)
    };
  }

  /**
   * 获取调用历史
   */
  async getHistory(limit: number = 100, offset: number = 0): Promise<APICall[]> {
    return this.calls
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(offset, offset + limit);
  }

  /**
   * 清理旧数据
   */
  async cleanup(daysToKeep: number = 30): Promise<number> {
    const cutoff = Date.now() - daysToKeep * 24 * 60 * 60 * 1000;
    const before = this.calls.length;

    this.calls = this.calls.filter(call => call.timestamp > cutoff);

    const deleted = before - this.calls.length;

    if (deleted > 0) {
      await this.saveData();
    }

    return deleted;
  }

  /**
   * 导出数据
   */
  async exportData(): Promise<string> {
    const data = {
      exportTime: new Date().toISOString(),
      stats: await this.getStats(),
      calls: this.calls
    };

    return JSON.stringify(data, null, 2);
  }

  /**
   * 加载历史数据
   */
  private async loadHistoricalData(): Promise<void> {
    try {
      const exists = await fs.access(this.dataPath).then(
        () => true,
        () => false
      );

      if (exists) {
        const content = await fs.readFile(this.dataPath, 'utf-8');
        const data = JSON.parse(content);

        if (Array.isArray(data.calls)) {
          this.calls = data.calls;
        }

        console.log(`✅ 已加载 ${this.calls.length} 条历史记录`);
      }
    } catch (error) {
      console.error('❌ 加载历史数据失败:', error);
    }
  }

  /**
   * 保存数据
   */
  private async saveData(): Promise<void> {
    try {
      const data = {
        version: '1.0.0',
        lastUpdated: new Date().toISOString(),
        calls: this.calls
      };

      await fs.writeFile(this.dataPath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      console.error('❌ 保存成本数据失败:', error);
      throw error;
    }
  }

  /**
   * 生成ID
   */
  private generateId(): string {
    return `cost_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
