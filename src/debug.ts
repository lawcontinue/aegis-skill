/**
 * Aegis Skill - 调试脚本
 *
 * 作者: 忒弥斯 (T-Mind) 🔮
 * 版本: v1.0
 * 创建时间: 2026-03-28
 */

import { ModelSuggester } from './model-suggester';

// 创建建议器
const suggester = new ModelSuggester();

// 测试复杂推理任务
const task = '分析并设计一个高并发的电商系统架构，需要考虑分布式、缓存、数据库分片等技术方案';

console.log('📋 任务描述:');
console.log(`  ${task}`);
console.log(`  长度: ${task.length} 字符`);
console.log('');

// 分析特征
const features = suggester.analyzeTask(task);

console.log('🔍 分析结果:');
console.log(`  复杂度: ${features.complexity}`);
console.log(`  代码生成: ${features.requiresCode}`);
console.log(`  长上下文: ${features.requiresLongContext}`);
console.log(`  推理需求: ${features.requiresReasoning}`);
console.log(`  优先级: ${features.priority}`);
console.log('');

// 生成建议
const suggestion = suggester.suggest({
  description: task,
  complexity: features.complexity || 'medium',
  requiresCode: features.requiresCode || false,
  requiresLongContext: features.requiresLongContext || false,
  requiresReasoning: features.requiresReasoning || false,
  priority: features.priority || 'balanced'
});

console.log('💡 推荐结果:');
console.log(`  模型: ${suggestion.model}`);
console.log(`  理由: ${suggestion.reason}`);
