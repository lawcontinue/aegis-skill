/**
 * Aegis Skill - 类型定义
 *
 * 作者: 忒弥斯 (T-Mind) 🔮
 * 版本: v1.0
 * 创建时间: 2026-03-28
 */

/**
 * 任务复杂度
 */
export type TaskComplexity = 'low' | 'medium' | 'high';

/**
 * 任务优先级
 */
export type TaskPriority = 'speed' | 'quality' | 'cost' | 'balanced';

/**
 * 任务特征
 */
export interface TaskFeatures {
  /** 任务描述 */
  description: string;
  /** 复杂度 */
  complexity: TaskComplexity;
  /** 是否需要代码生成 */
  requiresCode: boolean;
  /** 是否需要长上下文 */
  requiresLongContext: boolean;
  /** 是否需要推理 */
  requiresReasoning: boolean;
  /** 优先级 */
  priority: TaskPriority;
}

/**
 * 模型建议
 */
export interface ModelSuggestion {
  /** 推荐的模型 */
  model: string;
  /** 模型显示名称 */
  modelDisplayName?: string;
  /** 提供商 */
  provider?: string;
  /** 推荐理由 */
  reason: string;
  /** 预估成本（USD） */
  estimatedCost: number;
  /** 预估延迟（ms） */
  estimatedLatency: number;
  /** 置信度（0-1） */
  confidence: number;
  /** 模型特性 */
  features?: {
    maxContext: number;
    supportsCode: boolean;
    supportsLongContext: boolean;
    supportsReasoning: boolean;
  };
}

/**
 * Prompt 优化建议
 */
export interface PromptOptimization {
  /** 原始 prompt */
  original: string;
  /** 优化后的 prompt */
  optimized: string;
  /** 优化建议列表 */
  suggestions: string[];
  /** 预估提升（0-100%） */
  expectedImprovement: number;
}

/**
 * 模型信息
 */
export interface ModelInfo {
  /** 模型名称 */
  name: string;
  /** 提供商 */
  provider: string;
  /** 最大上下文（tokens） */
  maxContext: number;
  /** 输入成本（USD/1K tokens） */
  inputCost: number;
  /** 输出成本（USD/1K tokens） */
  outputCost: number;
  /** 平均延迟（ms） */
  averageLatency: number;
  /** 是否支持代码生成 */
  supportsCode: boolean;
  /** 是否支持长上下文 */
  supportsLongContext: boolean;
  /** 是否支持推理 */
  supportsReasoning: boolean;
}

/**
 * Aegis 配置
 */
export interface AegisConfig {
  /** 默认优先级 */
  defaultPriority: TaskPriority;
  /** 成本上限（USD） */
  maxCost: number;
  /** 延迟上限（ms） */
  maxLatency: number;
  /** 是否启用智能路由 */
  enableSmartRouting: boolean;
  /** 是否启用成本追踪 */
  enableCostTracking: boolean;
}
