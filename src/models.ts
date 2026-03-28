/**
 * Aegis Skill - 模型数据库
 *
 * 作者: 忒弥斯 (T-Mind) 🔮
 * 版本: v1.0
 * 创建时间: 2026-03-28
 */

import { ModelInfo } from './types';

/**
 * 支持的模型列表
 *
 * 数据来源: 2026-03-28 市场价格
 */
export const MODELS: Record<string, ModelInfo> = {
  // === GLM 系列（智谱） ===
  'glm-4.7-flash': {
    name: 'GLM-4.7-Flash',
    provider: 'zhipu',
    maxContext: 128000,
    inputCost: 0,
    outputCost: 0,
    averageLatency: 150,
    supportsCode: true,
    supportsLongContext: true,
    supportsReasoning: false
  },
  'glm-4.5-air': {
    name: 'GLM-4.5-Air',
    provider: 'zhipu',
    maxContext: 128000,
    inputCost: 0.00011,
    outputCost: 0.00028,
    averageLatency: 120,
    supportsCode: true,
    supportsLongContext: true,
    supportsReasoning: false
  },
  'glm-4.7': {
    name: 'GLM-4.7',
    provider: 'zhipu',
    maxContext: 128000,
    inputCost: 0.00028,
    outputCost: 0.00111,
    averageLatency: 200,
    supportsCode: true,
    supportsLongContext: true,
    supportsReasoning: true
  },
  'glm-5': {
    name: 'GLM-5',
    provider: 'zhipu',
    maxContext: 128000,
    inputCost: 0.00056,
    outputCost: 0.0025,
    averageLatency: 250,
    supportsCode: true,
    supportsLongContext: true,
    supportsReasoning: true
  },

  // === Qwen 系列（通义千问） ===
  'qwen-flash': {
    name: 'Qwen-Flash',
    provider: 'qwen',
    maxContext: 8000,
    inputCost: 0.00001,
    outputCost: 0.00002,
    averageLatency: 80,
    supportsCode: false,
    supportsLongContext: false,
    supportsReasoning: false
  },
  'qwen-turbo': {
    name: 'Qwen-Turbo',
    provider: 'qwen',
    maxContext: 8000,
    inputCost: 0.00005,
    outputCost: 0.0001,
    averageLatency: 100,
    supportsCode: false,
    supportsLongContext: false,
    supportsReasoning: false
  },
  'qwen3.5-plus': {
    name: 'Qwen-3.5-Plus',
    provider: 'qwen',
    maxContext: 32000,
    inputCost: 0.0005,
    outputCost: 0.001,
    averageLatency: 150,
    supportsCode: true,
    supportsLongContext: false,
    supportsReasoning: true
  },

  // === DeepSeek 系列（深度求索） ===
  'deepseek-chat': {
    name: 'DeepSeek-Chat',
    provider: 'deepseek',
    maxContext: 32000,
    inputCost: 0.0001,
    outputCost: 0.0002,
    averageLatency: 120,
    supportsCode: false,
    supportsLongContext: false,
    supportsReasoning: false
  },
  'deepseek-coder': {
    name: 'DeepSeek-Coder',
    provider: 'deepseek',
    maxContext: 16000,
    inputCost: 0.0001,
    outputCost: 0.0002,
    averageLatency: 150,
    supportsCode: true,
    supportsLongContext: false,
    supportsReasoning: false
  },
  'deepseek-reasoner': {
    name: 'DeepSeek-Reasoner',
    provider: 'deepseek',
    maxContext: 64000,
    inputCost: 0.0005,
    outputCost: 0.001,
    averageLatency: 250,
    supportsCode: false,
    supportsLongContext: false,
    supportsReasoning: true
  },

  // === Kimi 系列（月之暗面） ===
  'kimi-k2.5': {
    name: 'Kimi-K2.5',
    provider: 'moonshot',
    maxContext: 262000,
    inputCost: 0.001,
    outputCost: 0.002,
    averageLatency: 200,
    supportsCode: true,
    supportsLongContext: true,
    supportsReasoning: false
  }
};

/**
 * 按提供商分组模型
 */
export const MODELS_BY_PROVIDER: Record<string, string[]> = {
  'zhipu': ['glm-4.7-flash', 'glm-4.5-air', 'glm-4.7', 'glm-5'],
  'qwen': ['qwen-flash', 'qwen-turbo', 'qwen3.5-plus'],
  'deepseek': ['deepseek-chat', 'deepseek-coder', 'deepseek-reasoner'],
  'moonshot': ['kimi-k2.5']
};

/**
 * 获取模型信息
 */
export function getModelInfo(modelName: string): ModelInfo | undefined {
  return MODELS[modelName];
}

/**
 * 获取提供商的所有模型
 */
export function getModelsByProvider(provider: string): ModelInfo[] {
  const modelNames = MODELS_BY_PROVIDER[provider] || [];
  return modelNames.map(name => MODELS[name]).filter(Boolean);
}

/**
 * 计算预估成本
 */
export function estimateCost(
  modelName: string,
  inputTokens: number,
  outputTokens: number
): number {
  const model = getModelInfo(modelName);
  if (!model) return 0;

  const inputCost = model.inputCost * (inputTokens / 1000);
  const outputCost = model.outputCost * (outputTokens / 1000);

  return inputCost + outputCost;
}
