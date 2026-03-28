/**
 * Aegis Skill - 模型选择建议器
 *
 * 作者: 忒弥斯 (T-Mind) 🔮
 * 版本: v1.0
 * 创建时间: 2026-03-28
 */

import { TaskFeatures, ModelSuggestion } from './types';
import { getModelInfo, estimateCost } from './models';

/**
 * 模型选择建议器
 *
 * 基于任务特征推荐最优模型
 */
export class ModelSuggester {
  /**
   * 分析任务特征
   */
  analyzeTask(description: string): Partial<TaskFeatures> {
    const features: Partial<TaskFeatures> = {
      description,
      complexity: 'medium',
      requiresCode: false,
      requiresLongContext: false,
      requiresReasoning: false,
      priority: 'balanced'
    };

    const lowerDesc = description.toLowerCase();

    // 检测代码生成需求
    const codeKeywords = [
      '代码', 'code', '函数', 'function', '类', 'class',
      '实现', 'implement', '编程', 'program', '开发', 'develop'
    ];
    features.requiresCode = codeKeywords.some(kw => lowerDesc.includes(kw));

    // 检测长上下文需求
    const longContextKeywords = [
      '长文档', '长上下文', '合同', '协议', '论文', '文章',
      'book', 'document', 'contract', 'agreement', 'paper'
    ];
    features.requiresLongContext = longContextKeywords.some(kw =>
      lowerDesc.includes(kw)
    );

    // 检测推理需求
    const reasoningKeywords = [
      '分析', 'analyze', '推理', 'reasoning', '逻辑', 'logic',
      '策略', 'strategy', '评估', 'evaluate', '判断', 'judge'
    ];
    features.requiresReasoning = reasoningKeywords.some(kw =>
      lowerDesc.includes(kw)
    );

    // 检测优先级
    if (lowerDesc.includes('快速') || lowerDesc.includes('fast')) {
      features.priority = 'speed';
    } else if (lowerDesc.includes('质量') || lowerDesc.includes('quality')) {
      features.priority = 'quality';
    } else if (lowerDesc.includes('便宜') || lowerDesc.includes('cheap')) {
      features.priority = 'cost';
    }

    // 简单问答任务（如"法国的首都是哪里"）自动标记为 speed
    // 但不包括教育性问题（如"什么是人工智能"）
    const simpleQuestionPattern = /(的首都|是多少|是谁|哪里|哪个)/i;
    const educationalPattern = /(什么是|什么是|如何|怎么)/i;
    if (
      simpleQuestionPattern.test(lowerDesc) &&
      !educationalPattern.test(lowerDesc) &&
      lowerDesc.length < 30 &&
      !features.requiresReasoning
    ) {
      features.priority = 'speed';
    }

    // 检测复杂度（基于长度和关键词）
    if (lowerDesc.length < 50) {
      // 短任务：检查是否包含复杂技术词汇
      const technicalKeywords = [
        '架构', 'architecture', '分布式', 'distributed',
        '缓存', 'cache', '数据库', 'database', '系统', 'system'
      ];
      const hasTechnicalKeywords = technicalKeywords.some(kw => lowerDesc.includes(kw));
      features.complexity = hasTechnicalKeywords ? 'medium' : 'low';
    } else if (lowerDesc.length > 100) {
      features.complexity = 'high';
    }

    return features;
  }

  /**
   * 推荐模型
   */
  suggest(features: TaskFeatures): ModelSuggestion {
    // 高优先级规则匹配

    // 1. 复杂推理任务 -> DeepSeek Reasoner
    if (
      features.requiresReasoning &&
      features.complexity !== 'low' &&
      features.priority !== 'speed'
    ) {
      return this.createSuggestion('deepseek-reasoner', features, {
        reason: '复杂推理任务，推荐 DeepSeek Reasoner（深度推理能力）',
        confidence: 0.9
      });
    }

    // 2. 长上下文任务 -> Kimi-K2.5
    if (features.requiresLongContext) {
      return this.createSuggestion('kimi-k2.5', features, {
        reason: '需要长上下文支持（262K tokens），推荐 Kimi-K2.5',
        confidence: 0.95
      });
    }

    // 3. 代码生成任务 -> DeepSeek Coder
    if (features.requiresCode && features.priority !== 'quality') {
      return this.createSuggestion('deepseek-coder', features, {
        reason: '代码生成任务，推荐 DeepSeek Coder（代码专精）',
        confidence: 0.85
      });
    }

    // 4. 快速响应任务 -> Qwen Flash
    if (features.priority === 'speed') {
      return this.createSuggestion('qwen-flash', features, {
        reason: '快速响应任务，推荐 Qwen Flash（80ms 延迟）',
        confidence: 0.9
      });
    }

    // 5. 成本敏感任务 -> GLM-4.7-Flash（免费）
    if (features.priority === 'cost') {
      return this.createSuggestion('glm-4.7-flash', features, {
        reason: '成本敏感任务，推荐 GLM-4.7-Flash（完全免费）',
        confidence: 0.95
      });
    }

    // 6. 质量优先任务 -> GLM-5（最强推理）
    if (features.priority === 'quality' && !features.requiresCode) {
      return this.createSuggestion('glm-5', features, {
        reason: '质量优先任务，推荐 GLM-5（最强工具调用能力）',
        confidence: 0.9
      });
    }

    // 7. 代码 + 质量优先 -> GLM-4.7
    if (features.requiresCode && features.priority === 'quality') {
      return this.createSuggestion('glm-4.7', features, {
        reason: '代码生成 + 质量优先，推荐 GLM-4.7（平衡性能）',
        confidence: 0.85
      });
    }

    // 默认：Qwen 3.5 Plus（平衡选择）
    return this.createSuggestion('qwen3.5-plus', features, {
      reason: '默认推荐 Qwen 3.5 Plus（平衡性能、成本、速度）',
      confidence: 0.8
    });
  }

  /**
   * 创建建议对象
   */
  private createSuggestion(
    modelName: string,
    features: TaskFeatures,
    options: {
      reason: string;
      confidence: number;
    }
  ): ModelSuggestion {
    const modelInfo = getModelInfo(modelName);

    if (!modelInfo) {
      // 降级到默认模型
      return this.createSuggestion('qwen3.5-plus', features, {
        reason: '模型不可用，使用默认推荐 Qwen 3.5 Plus',
        confidence: 0.5
      });
    }

    // 估算成本（假设 1000 输入 + 500 输出）
    const estimatedCost = estimateCost(modelName, 1000, 500);

    return {
      model: modelName,
      modelDisplayName: modelInfo.name,
      provider: modelInfo.provider,
      reason: options.reason,
      estimatedCost,
      estimatedLatency: modelInfo.averageLatency,
      confidence: options.confidence,
      features: {
        maxContext: modelInfo.maxContext,
        supportsCode: modelInfo.supportsCode,
        supportsLongContext: modelInfo.supportsLongContext,
        supportsReasoning: modelInfo.supportsReasoning
      }
    };
  }

  /**
   * 格式化建议为用户友好的输出
   */
  formatSuggestion(suggestion: ModelSuggestion): string {
    const lines: string[] = [];

    lines.push('💡 **Aegis 模型建议**\n');

    lines.push(`**推荐模型**: ${suggestion.modelDisplayName}`);
    lines.push(`**提供商**: ${suggestion.provider}`);
    lines.push('');

    lines.push('**理由**:');
    lines.push(`  ${suggestion.reason}`);
    lines.push('');

    lines.push('**预估**:');
    lines.push(`  💰 成本: $${suggestion.estimatedCost.toFixed(6)}`);
    lines.push(`  ⚡ 延迟: ${suggestion.estimatedLatency}ms`);
    lines.push(`  📊 置信度: ${(suggestion.confidence * 100).toFixed(0)}%`);
    lines.push('');

    lines.push('**模型特性**:');
    if (suggestion.features?.maxContext && suggestion.features.maxContext >= 100000) {
      lines.push(`  ✅ 长上下文: ${suggestion.features.maxContext} tokens`);
    }
    if (suggestion.features?.supportsCode) {
      lines.push('  ✅ 代码生成');
    }
    if (suggestion.features?.supportsReasoning) {
      lines.push('  ✅ 深度推理');
    }

    return lines.join('\n');
  }
}

/**
 * 使用示例
 */
export function suggestModelForTask(description: string): string {
  const suggester = new ModelSuggester();

  // 分析任务特征
  const features = suggester.analyzeTask(description);

  // 生成建议
  const suggestion = suggester.suggest({
    ...features,
    description
  } as TaskFeatures);

  // 格式化输出
  return suggester.formatSuggestion(suggestion);
}
