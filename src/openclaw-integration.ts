/**
 * Aegis Skill - OpenClaw 集成层
 *
 * 作者: Code 💻
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 目的: 将 Aegis 集成到 OpenClaw Gateway
 */

import { AegisService, createAndStartService } from './aegis-service';
import { ModelSuggestion } from './types';

/**
 * OpenClaw LLM 请求接口
 */
export interface LLMRequest {
  /** 任务描述 */
  task: string;

  /** 当前使用的模型（可选） */
  currentModel?: string;

  /** 用户偏好（可选） */
  preferences?: {
    /** 优先级：speed | balanced | quality */
    priority?: 'speed' | 'balanced' | 'quality';
    /** 最大成本 */
    maxCost?: number;
    /** 最大延迟（毫秒） */
    maxLatency?: number;
  };
}

/**
 * OpenClaw LLM 响应接口
 */
export interface LLMResponse {
  /** 模型名称 */
  model: string;

  /** 提供商 */
  provider: string;

  /** 显示名称 */
  displayName: string;

  /** 推荐理由 */
  reason: string;

  /** 预估成本 */
  cost: number;

  /** 预估延迟（毫秒） */
  latency: number;

  /** 置信度（0-1） */
  confidence: number;

  /** 建议操作 */
  action: 'apply' | 'ignore' | 'review';
}

/**
 * OpenClaw 集成配置
 */
export interface OpenClawIntegrationConfig {
  /** Aegis 配置文件路径 */
  configPath?: string;

  /** 是否启用自动建议 */
  autoSuggest?: boolean;

  /** 是否收集成本统计 */
  trackCosts?: boolean;

  /** 是否评估质量 */
  evaluateQuality?: boolean;
}

/**
 * OpenClaw 集成类
 */
export class OpenClawIntegration {
  private service: AegisService | null = null;
  private config: OpenClawIntegrationConfig;

  constructor(config: OpenClawIntegrationConfig = {}) {
    this.config = {
      configPath: config.configPath || './aegis-config.json',
      autoSuggest: config.autoSuggest ?? true,
      trackCosts: config.trackCosts ?? true,
      evaluateQuality: config.evaluateQuality ?? true,
    };
  }

  /**
   * 启动 OpenClaw 集成
   */
  async start(): Promise<void> {
    console.log('🚀 启动 Aegis OpenClaw 集成...');
    this.service = await createAndStartService(this.config.configPath);
    console.log('✅ Aegis OpenClaw 集成已启动');
  }

  /**
   * 停止 OpenClaw 集成
   */
  async stop(): Promise<void> {
    if (this.service) {
      await this.service.stop();
      this.service = null;
      console.log('✅ Aegis OpenClaw 集成已停止');
    }
  }

  /**
   * 获取模型建议（主要接口）
   */
  async getModelSuggestion(request: LLMRequest): Promise<LLMResponse | null> {
    if (!this.service || this.service.getStatus() !== 'running') {
      console.warn('⚠️ Aegis 服务未运行');
      return null;
    }

    try {
      // 获取推荐
      const suggestion: ModelSuggestion = await this.service.recommend(request.task);

      // 转换为 OpenClaw 格式
      const response: LLMResponse = {
        model: suggestion.model.id,
        provider: suggestion.model.provider,
        displayName: suggestion.model.displayName,
        reason: suggestion.reason,
        cost: suggestion.estimatedCost,
        latency: suggestion.estimatedLatency,
        confidence: suggestion.confidence,
        action: this.determineAction(suggestion, request),
      };

      return response;
    } catch (error) {
      console.error('❌ 获取模型建议失败:', error);
      return null;
    }
  }

  /**
   * 确定建议操作
   */
  private determineAction(
    suggestion: ModelSuggestion,
    request: LLMRequest
  ): 'apply' | 'ignore' | 'review' {
    // 如果用户已经指定了当前模型
    if (request.currentModel) {
      // 如果推荐模型与当前模型相同，忽略
      if (suggestion.model.id === request.currentModel) {
        return 'ignore';
      }
    }

    // 如果置信度很高（≥0.9），自动应用
    if (suggestion.confidence >= 0.9) {
      return 'apply';
    }

    // 否则需要用户审查
    return 'review';
  }

  /**
   * 记录 API 调用（成本统计）
   */
  async recordApiCall(call: {
    model: string;
    provider: string;
    inputTokens: number;
    outputTokens: number;
    cost: number;
    latency: number;
  }): Promise<void> {
    if (!this.service || !this.config.trackCosts) {
      return;
    }

    try {
      await this.service.recordApiCall(call);
    } catch (error) {
      console.error('❌ 记录 API 调用失败:', error);
    }
  }

  /**
   * 获取成本统计报告
   */
  async getCostReport(): Promise<string | null> {
    if (!this.service || !this.config.trackCosts) {
      return null;
    }

    try {
      const report = await this.service.generateCostReport('markdown');
      return report;
    } catch (error) {
      console.error('❌ 生成成本报告失败:', error);
      return null;
    }
  }

  /**
   * 评估响应质量
   */
  async evaluateQuality(input: {
    task: string;
    response: string;
    model: string;
  }): Promise<{
    score: number;
    grade: string;
    details: string;
  } | null> {
    if (!this.service || !this.config.evaluateQuality) {
      return null;
    }

    try {
      const evaluation = await this.service.evaluateQuality(input.task, input.response);
      return {
        score: evaluation.totalScore,
        grade: evaluation.grade,
        details: evaluation.details,
      };
    } catch (error) {
      console.error('❌ 评估质量失败:', error);
      return null;
    }
  }

  /**
   * 健康检查
   */
  healthCheck(): {
    status: string;
    serviceStatus: string;
    features: {
      modelSuggestion: boolean;
      costTracking: boolean;
      qualityEvaluation: boolean;
    };
  } {
    return {
      status: this.service ? 'running' : 'stopped',
      serviceStatus: this.service?.getStatus() || 'stopped',
      features: {
        modelSuggestion: this.config.autoSuggest ?? true,
        costTracking: this.config.trackCosts ?? true,
        qualityEvaluation: this.config.evaluateQuality ?? true,
      },
    };
  }
}

/**
 * 创建并启动 OpenClaw 集成（便捷函数）
 */
export async function createOpenClawIntegration(
  config?: OpenClawIntegrationConfig
): Promise<OpenClawIntegration> {
  const integration = new OpenClawIntegration(config);
  await integration.start();
  return integration;
}
