/**
 * Aegis Skill - Prompt 优化器
 *
 * 作者: Aria 🎨 + Crit ⚖️
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: 基于质量评估结果生成 Prompt 优化建议
 */

import { QualityEvaluation, QualityScore } from './quality-evaluator';

/**
 * 优化建议类型
 */
export type SuggestionType =
  | 'add_context'
  | 'clarify_intent'
  | 'specify_format'
  | 'break_down'
  | 'add_constraints'
  | 'improve_clarity'
  | 'add_examples'
  | 'reduce_ambiguity';

/**
 * 优化建议
 */
export interface PromptSuggestion {
  /** 类型 */
  type: SuggestionType;

  /** 优先级 */
  priority: 'high' | 'medium' | 'low';

  /** 标题 */
  title: string;

  /** 描述 */
  description: string;

  /** 示例 */
  example?: {
    before: string;
    after: string;
  };

  /** 预期改进 */
  expectedImprovement?: {
    dimension: keyof QualityScore;
    improvement: number;
  };
}

/**
 * 优化报告
 */
export interface OptimizationReport {
  /** 原始 prompt */
  originalPrompt: string;

  /** 质量评估 */
  evaluation: QualityEvaluation;

  /** 优化建议 */
  suggestions: PromptSuggestion[];

  /** 优化后的 prompt（可选） */
  optimizedPrompt?: string;

  /** 预期评分改进 */
  expectedImprovement?: {
    current: number;
    expected: number;
    delta: number;
  };
}

/**
 * Prompt 优化器
 */
export class PromptOptimizer {
  /**
   * 分析 Prompt 并生成优化建议
   */
  analyze(prompt: string, evaluation: QualityEvaluation): OptimizationReport {
    const suggestions: PromptSuggestion[] = [];

    // 1. 相关性分析
    if (evaluation.score.relevance < 20) {
      suggestions.push(this.generateRelevanceSuggestion(prompt));
    }

    // 2. 完整性分析
    if (evaluation.score.completeness < 18) {
      suggestions.push(this.generateCompletenessSuggestion(prompt));
    }

    // 3. 准确性分析
    if (evaluation.score.accuracy < 18) {
      suggestions.push(this.generateAccuracySuggestion(prompt));
    }

    // 4. 清晰性分析
    if (evaluation.score.clarity < 15) {
      suggestions.push(this.generateClaritySuggestion(prompt));
    }

    // 5. 通用优化建议
    suggestions.push(...this.generateGeneralSuggestions(prompt));

    // 按优先级排序
    suggestions.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    return {
      originalPrompt: prompt,
      evaluation,
      suggestions
    };
  }

  /**
   * 生成优化后的 Prompt
   */
  generateOptimizedPrompt(report: OptimizationReport): string {
    let optimized = report.originalPrompt;

    // 应用建议（从高到低优先级）
    report.suggestions
      .filter(s => s.priority === 'high')
      .forEach(suggestion => {
        if (suggestion.example) {
          // 简化实现：使用示例中的 after
          // 实际应用中需要更智能的合并逻辑
        }
      });

    return optimized;
  }

  /**
   * 生成相关性建议
   */
  private generateRelevanceSuggestion(prompt: string): PromptSuggestion {
    return {
      type: 'clarify_intent',
      priority: 'high',
      title: '📌 明确意图',
      description: 'Prompt 缺少明确的意图说明，建议添加具体目标或问题',
      example: {
        before: prompt,
        after: `我需要${prompt}。请提供详细的分析和建议。`
      },
      expectedImprovement: {
        dimension: 'relevance',
        improvement: 10
      }
    };
  }

  /**
   * 生成完整性建议
   */
  private generateCompletenessSuggestion(prompt: string): PromptSuggestion {
    return {
      type: 'add_context',
      priority: 'high',
      title: '📋 补充上下文',
      description: 'Prompt 缺少必要的上下文信息，建议添加背景、约束条件或期望输出',
      example: {
        before: prompt,
        after: `${prompt}\n\n背景：[补充背景信息]\n约束条件：[列出具体约束]\n期望输出：[描述期望的输出格式]`
      },
      expectedImprovement: {
        dimension: 'completeness',
        improvement: 8
      }
    };
  }

  /**
   * 生成准确性建议
   */
  private generateAccuracySuggestion(prompt: string): PromptSuggestion {
    return {
      type: 'add_constraints',
      priority: 'medium',
      title: '⚠️  添加约束条件',
      description: 'Prompt 可能导致不准确或矛盾的响应，建议添加事实核查要求或数据来源要求',
      example: {
        before: prompt,
        after: `${prompt}\n\n要求：\n- 基于可靠数据来源\n- 避免不确定的表述\n- 标注信息来源`
      },
      expectedImprovement: {
        dimension: 'accuracy',
        improvement: 7
      }
    };
  }

  /**
   * 生成清晰性建议
   */
  private generateClaritySuggestion(prompt: string): PromptSuggestion {
    return {
      type: 'improve_clarity',
      priority: 'medium',
      title: '🔍 提升清晰度',
      description: 'Prompt 可能存在模糊表达，建议使用更具体的词汇和明确的结构',
      example: {
        before: prompt,
        after: `请按照以下结构回答：\n1. [第一部分]\n2. [第二部分]\n3. [第三部分]\n\n${prompt}`
      },
      expectedImprovement: {
        dimension: 'clarity',
        improvement: 5
      }
    };
  }

  /**
   * 生成通用优化建议
   */
  private generateGeneralSuggestions(prompt: string): PromptSuggestion[] {
    const suggestions: PromptSuggestion[] = [];

    // 检测是否缺少格式要求
    if (!prompt.toLowerCase().includes('格式') && !prompt.toLowerCase().includes('format')) {
      suggestions.push({
        type: 'specify_format',
        priority: 'medium',
        title: '📝 指定输出格式',
        description: '建议添加输出格式要求（如 Markdown、列表、表格等）',
        example: {
          before: prompt,
          after: `${prompt}\n\n输出格式：Markdown 列表`
        }
      });
    }

    // 检测是否过长（需要分解）
    if (prompt.length > 500) {
      suggestions.push({
        type: 'break_down',
        priority: 'low',
        title: '✂️  分解复杂任务',
        description: 'Prompt 过长，建议将复杂任务分解为多个子任务',
        example: {
          before: prompt,
          after: `${prompt.substring(0, 100)}...\n\n[建议分解为多个子任务分别处理]`
        }
      });
    }

    // 检测是否缺少示例
    if (!prompt.includes('例如') && !prompt.includes('example')) {
      suggestions.push({
        type: 'add_examples',
        priority: 'low',
        title: '💡 添加示例',
        description: '建议添加具体示例来说明期望的输出',
        example: {
          before: prompt,
          after: `${prompt}\n\n例如：\n输入：[示例输入]\n输出：[示例输出]`
        }
      });
    }

    return suggestions;
  }

  /**
   * 优化 Prompt
   */
  optimize(report: OptimizationReport): OptimizationReport {
    // 生成优化后的 Prompt
    const optimizedPrompt = this.generateOptimizedPrompt(report);

    // 预期评分改进
    const totalImprovement = report.suggestions.reduce(
      (sum, s) => sum + (s.expectedImprovement?.improvement || 0),
      0
    );

    const expectedImprovement = {
      current: report.evaluation.score.total,
      expected: Math.min(100, report.evaluation.score.total + totalImprovement),
      delta: totalImprovement
    };

    return {
      ...report,
      optimizedPrompt,
      expectedImprovement
    };
  }

  /**
   * 格式化优化报告
   */
  formatReport(report: OptimizationReport, format: 'text' | 'markdown' | 'json' = 'markdown'): string {
    switch (format) {
      case 'text':
        return this.formatText(report);
      case 'markdown':
        return this.formatMarkdown(report);
      case 'json':
        return JSON.stringify(report, null, 2);
      default:
        throw new Error(`不支持的格式: ${format}`);
    }
  }

  /**
   * 文本格式
   */
  private formatText(report: OptimizationReport): string {
    const lines: string[] = [];

    lines.push('='.repeat(70));
    lines.push('Prompt 优化报告');
    lines.push('='.repeat(70));
    lines.push('');
    lines.push(`当前评分: ${report.evaluation.score.total}/100`);
    lines.push('');

    if (report.expectedImprovement) {
      lines.push(`预期评分: ${report.expectedImprovement.expected}/100 (+${report.expectedImprovement.delta})`);
      lines.push('');
    }

    lines.push('优化建议:');
    lines.push('');

    report.suggestions.forEach((suggestion, index) => {
      lines.push(`${index + 1}. ${suggestion.title} [${suggestion.priority.toUpperCase()}]`);
      lines.push(`   ${suggestion.description}`);

      if (suggestion.expectedImprovement) {
        lines.push(
          `   预期改进: +${suggestion.expectedImprovement.improvement} ${suggestion.expectedImprovement.dimension}`
        );
      }

      if (suggestion.example) {
        lines.push('');
        lines.push('   示例:');
        lines.push(`   Before: ${suggestion.example.before.substring(0, 50)}...`);
        lines.push(`   After:  ${suggestion.example.after.substring(0, 50)}...`);
      }

      lines.push('');
    });

    if (report.optimizedPrompt) {
      lines.push('-'.repeat(70));
      lines.push('优化后的 Prompt:');
      lines.push('-'.repeat(70));
      lines.push('');
      lines.push(report.optimizedPrompt);
    }

    lines.push('');
    lines.push('='.repeat(70));

    return lines.join('\n');
  }

  /**
   * Markdown 格式
   */
  private formatMarkdown(report: OptimizationReport): string {
    const lines: string[] = [];

    lines.push('# Prompt 优化报告');
    lines.push('');
    lines.push(`**当前评分**: ${report.evaluation.score.total}/100`);
    lines.push('');

    if (report.expectedImprovement) {
      lines.push(`**预期评分**: ${report.expectedImprovement.expected}/100 (+${report.expectedImprovement.delta})`);
      lines.push('');
    }

    lines.push('## 💡 优化建议');
    lines.push('');

    report.suggestions.forEach((suggestion, index) => {
      const priorityEmoji = suggestion.priority === 'high' ? '🔴' : suggestion.priority === 'medium' ? '🟡' : '🟢';

      lines.push(`### ${priorityEmoji} ${index + 1}. ${suggestion.title}`);
      lines.push('');
      lines.push(suggestion.description);
      lines.push('');

      if (suggestion.expectedImprovement) {
        lines.push(
          `**预期改进**: +${suggestion.expectedImprovement.improvement} ${suggestion.expectedImprovement.dimension}`
        );
        lines.push('');
      }

      if (suggestion.example) {
        lines.push('**示例**:');
        lines.push('');
        lines.push('```');
        lines.push('Before:');
        lines.push(suggestion.example.before);
        lines.push('');
        lines.push('After:');
        lines.push(suggestion.example.after);
        lines.push('```');
        lines.push('');
      }
    });

    if (report.optimizedPrompt) {
      lines.push('## ✨ 优化后的 Prompt');
      lines.push('');
      lines.push('```');
      lines.push(report.optimizedPrompt);
      lines.push('```');
      lines.push('');
    }

    return lines.join('\n');
  }
}
