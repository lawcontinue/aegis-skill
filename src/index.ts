/**
 * Aegis Skill - 主入口
 *
 * 作者: 忒弥斯 (T-Mind) 🔮
 * 版本: v1.0
 * 创建时间: 2026-03-28
 */

export { ModelSuggester, suggestModelForTask } from './model-suggester';
export { MODELS, MODELS_BY_PROVIDER, getModelInfo, estimateCost } from './models';
export type {
  TaskComplexity,
  TaskPriority,
  TaskFeatures,
  ModelSuggestion,
  PromptOptimization,
  ModelInfo,
  AegisConfig
} from './types';

/**
 * Aegis 版本
 */
export const VERSION = '1.0.0';

/**
 * Aegis Skill 信息
 */
export const SKILL_INFO = {
  name: 'aegis',
  version: VERSION,
  description: 'OpenClaw 智能优化插件（模型选择、Prompt 优化、成本统计）',
  author: '忒弥斯 (T-Mind) 🔮',
  familyApproval: 'A (93.4/100)',
  created: '2026-03-28',
  features: [
    '智能模型选择',
    'Prompt 优化建议',
    '成本统计',
    '质量评估'
  ]
};
