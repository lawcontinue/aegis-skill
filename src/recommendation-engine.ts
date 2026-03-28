/**
 * Aegis Skill - 推荐引擎
 *
 * 作者: Code 💻（程序员）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: 智能模型推荐引擎
 */

import { ModelSuggester } from './model-suggester';
import { ModelSuggestion } from './types';
import { ConfigManager } from './config';

/**
 * 任务特征
 */
export interface TaskFeatures {
  /** 复杂度 */
  complexity: 'low' | 'medium' | 'high';

  /** 是否需要代码 */
  requiresCode: boolean;

  /** 是否需要长上下文 */
  requiresLongContext: boolean;

  /** 是否需要推理 */
  requiresReasoning: boolean;

  /** 优先级 */
  priority: 'speed' | 'balanced' | 'quality';
}

/**
 * 推荐请求
 */
export interface RecommendationRequest {
  /** 任务描述 */
  description: string;

  /** 复杂度 */
  complexity?: 'low' | 'medium' | 'high';

  /** 是否需要代码 */
  requiresCode?: boolean;

  /** 是否需要长上下文 */
  requiresLongContext?: boolean;

  /** 是否需要推理 */
  requiresReasoning?: boolean;

  /** 优先级 */
  priority?: 'speed' | 'balanced' | 'quality';
}

/**
 * 推荐结果（增强版）
 */
export interface RecommendationResult extends ModelSuggestion {
  /** 推荐ID */
  id: string;

  /** 推荐时间 */
  timestamp: number;

  /** 任务特征 */
  taskFeatures: TaskFeatures;

  /** 替代方案 */
  alternatives?: ModelSuggestion[];
}

/**
 * 推荐引擎
 */
export class RecommendationEngine {
  private modelSuggester: ModelSuggester;
  public initialized: boolean = false;

  /**
   * 构造函数
   */
  constructor(private config: ConfigManager) {
    this.modelSuggester = new ModelSuggester();
  }

  /**
   * 初始化
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    // 加载模型数据库
    // 这里可以预加载一些模型信息
    this.initialized = true;

    console.log('✅ 推荐引擎已初始化');
  }

  /**
   * 关闭
   */
  async shutdown(): Promise<void> {
    this.initialized = false;
    console.log('✅ 推荐引擎已关闭');
  }

  /**
   * 推荐模型（核心方法）
   */
  async recommend(request: RecommendationRequest): Promise<RecommendationResult> {
    if (!this.initialized) {
      throw new Error('RecommendationEngine not initialized');
    }

    // 1. 分析任务特征
    const features = this.analyzeTask(request);

    // 2. 获取主推荐
    const suggestion = this.modelSuggester.suggest({
      description: request.description,
      complexity: features.complexity,
      requiresCode: features.requiresCode,
      requiresLongContext: features.requiresLongContext,
      requiresReasoning: features.requiresReasoning,
      priority: features.priority
    });

    // 3. 生成替代方案（可选）
    const alternatives = this.generateAlternatives(suggestion, features);

    // 4. 构建结果
    const result: RecommendationResult = {
      ...suggestion,
      id: this.generateId(),
      timestamp: Date.now(),
      taskFeatures: features,
      alternatives: alternatives.length > 0 ? alternatives : undefined
    };

    return result;
  }

  /**
   * 分析任务特征
   */
  private analyzeTask(request: RecommendationRequest): TaskFeatures {
    // 1. 复杂度分析
    let complexity: 'low' | 'medium' | 'high' = 'medium';

    if (request.complexity) {
      complexity = request.complexity;
    } else {
      // 自动检测
      const desc = request.description.toLowerCase();

      // 简单任务
      if (
        desc.includes('简单') ||
        desc.includes('快速') ||
        desc.includes('是什么') ||
        desc.includes('哪里') ||
        desc.length < 20
      ) {
        complexity = 'low';
      }

      // 复杂任务
      if (
        desc.includes('复杂') ||
        desc.includes('设计') ||
        desc.includes('架构') ||
        desc.includes('优化') ||
        desc.length > 100
      ) {
        complexity = 'high';
      }
    }

    // 2. 代码检测
    const requiresCode =
      request.requiresCode ??
      /代码|编程|实现|函数|算法|debug|脚本|python|javascript|typescript/i.test(
        request.description
      );

    // 3. 长上下文检测
    const requiresLongContext =
      request.requiresLongContext ??
      /合同|文档|长篇|论文|分析.*章|阅读|总结|pdf|word/i.test(
        request.description
      );

    // 4. 推理检测
    const requiresReasoning =
      request.requiresReasoning ??
      /分析|设计|架构|推理|策略|优化|方案|判断|评估/i.test(
        request.description
      );

    // 5. 优先级
    let priority: 'speed' | 'balanced' | 'quality' = 'balanced';

    if (request.priority) {
      priority = request.priority;
    } else {
      // 自动检测
      const desc = request.description.toLowerCase();

      if (desc.includes('快速') || desc.includes('实时') || complexity === 'low') {
        priority = 'speed';
      }

      if (desc.includes('高质量') || desc.includes('准确') || complexity === 'high') {
        priority = 'quality';
      }
    }

    return {
      complexity,
      requiresCode,
      requiresLongContext,
      requiresReasoning,
      priority
    };
  }

  /**
   * 生成替代方案
   */
  private generateAlternatives(
    primary: ModelSuggestion,
    features: TaskFeatures
  ): ModelSuggestion[] {
    const alternatives: ModelSuggestion[] = [];

    // 如果主推荐不是速度优先，添加快速方案
    if (features.priority !== 'speed') {
      const speedOption = this.modelSuggester.suggest({
        description: '快速响应',
        complexity: features.complexity,
        requiresCode: features.requiresCode,
        requiresLongContext: features.requiresLongContext,
        requiresReasoning: features.requiresReasoning,
        priority: 'speed'
      });

      if (speedOption.model !== primary.model) {
        alternatives.push(speedOption);
      }
    }

    // 如果主推荐不是质量优先，添加高质量方案
    if (features.priority !== 'quality') {
      const qualityOption = this.modelSuggester.suggest({
        description: '高质量输出',
        complexity: features.complexity,
        requiresCode: features.requiresCode,
        requiresLongContext: features.requiresLongContext,
        requiresReasoning: features.requiresReasoning,
        priority: 'quality'
      });

      if (qualityOption.model !== primary.model) {
        alternatives.push(qualityOption);
      }
    }

    // 最多返回 2 个替代方案
    return alternatives.slice(0, 2);
  }

  /**
   * 生成推荐ID
   */
  private generateId(): string {
    return `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 批量推荐
   */
  async recommendBatch(
    requests: RecommendationRequest[]
  ): Promise<RecommendationResult[]> {
    const results: RecommendationResult[] = [];

    for (const request of requests) {
      const result = await this.recommend(request);
      results.push(result);
    }

    return results;
  }

  /**
   * 获取推荐统计
   */
  getStats() {
    // 简化实现
    return {
      totalRecommendations: 0,
      averageConfidence: 0,
      topModels: []
    };
  }
}
