/**
 * Aegis Skill - 格式化输出工具
 *
 * 作者: Aria 🎨（创意执行者）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 */

import { ModelSuggestion } from './types';
import {
  OutputFormat,
  UserAction,
  PREDEFINED_ACTIONS,
  OUTPUT_TEMPLATES,
  EMOJI_MAP
} from './interaction-design';

/**
 * 格式化选项
 */
export interface FormatOptions {
  /** 输出格式 */
  format?: OutputFormat;

  /** 是否显示emoji */
  showEmoji?: boolean;

  /** 是否显示操作选项 */
  showActions?: boolean;

  /** 自定义操作 */
  customActions?: UserAction[];
}

/**
 * 默认格式化选项
 */
const DEFAULT_FORMAT_OPTIONS: FormatOptions = {
  format: OutputFormat.Standard,
  showEmoji: true,
  showActions: true,
  customActions: undefined
};

/**
 * 格式化工具类
 */
export class OutputFormatter {
  /**
   * 格式化模型建议
   */
  formatModelSuggestion(
    suggestion: ModelSuggestion,
    options?: FormatOptions
  ): string {
    const opts = { ...DEFAULT_FORMAT_OPTIONS, ...options };

    switch (opts.format) {
      case OutputFormat.Minimal:
        return this.formatMinimal(suggestion, opts);
      case OutputFormat.Standard:
        return this.formatStandard(suggestion, opts);
      case OutputFormat.Verbose:
        return this.formatVerbose(suggestion, opts);
      case OutputFormat.JSON:
        return this.formatJSON(suggestion);
      default:
        return this.formatStandard(suggestion, opts);
    }
  }

  /**
   * 简洁格式（1-2行）
   */
  private formatMinimal(
    suggestion: ModelSuggestion,
    options: FormatOptions
  ): string {
    const emoji = options.showEmoji ? EMOJI_MAP['model-suggestion'] : '';
    const model = suggestion.modelDisplayName || suggestion.model;

    // 核心信息：模型 + 成本 + 延迟
    const message = `推荐 ${model}（💰$${suggestion.estimatedCost.toFixed(6)} | ⚡${suggestion.estimatedLatency}ms）`;

    return OUTPUT_TEMPLATES.minimal(emoji, message);
  }

  /**
   * 标准格式（3-5行 + 操作）
   */
  private formatStandard(
    suggestion: ModelSuggestion,
    options: FormatOptions
  ): string {
    const emoji = (options.showEmoji ?? true) ? EMOJI_MAP['model-suggestion'] : '';
    const title = 'Aegis 模型建议';

    // 核心内容
    const content = this.buildSuggestionContent(suggestion, options.showEmoji ?? true);

    // 操作选项
    const actions = options.showActions
      ? (options.customActions || [
          PREDEFINED_ACTIONS.apply,
          PREDEFINED_ACTIONS.ignore,
          PREDEFINED_ACTIONS.learnMore
        ])
      : [];

    return OUTPUT_TEMPLATES.standard(emoji, title, content, actions);
  }

  /**
   * 详细格式（包含解释）
   */
  private formatVerbose(
    suggestion: ModelSuggestion,
    options: FormatOptions
  ): string {
    const emoji = options.showEmoji ? EMOJI_MAP['model-suggestion'] : '';
    const title = 'Aegis 模型建议';

    // 核心内容
    const content = this.buildSuggestionContent(suggestion, options.showEmoji ?? true);

    // 详细解释
    const details = this.buildSuggestionDetails(suggestion);

    // 操作选项
    const actions = options.showActions
      ? (options.customActions || [
          PREDEFINED_ACTIONS.apply,
          PREDEFINED_ACTIONS.ignore,
          PREDEFINED_ACTIONS.customize,
          PREDEFINED_ACTIONS.learnMore
        ])
      : [];

    return OUTPUT_TEMPLATES.verbose(emoji, title, content, details, actions);
  }

  /**
   * JSON格式
   */
  private formatJSON(suggestion: ModelSuggestion): string {
    return JSON.stringify(suggestion, null, 2);
  }

  /**
   * 构建建议内容
   */
  private buildSuggestionContent(
    suggestion: ModelSuggestion,
    showEmoji: boolean
  ): string {
    const lines: string[] = [];

    // 推荐模型
    const model = suggestion.modelDisplayName || suggestion.model;
    lines.push(`**推荐模型**: ${model}`);

    // 推荐理由（截断到1行）
    const reason = suggestion.reason.split('，')[0];
    lines.push(`**理由**: ${reason}`);

    lines.push('');

    // 预估信息
    const costEmoji = showEmoji ? '💰' : '';
    const latencyEmoji = showEmoji ? '⚡' : '';
    const confidenceEmoji = showEmoji ? '📊' : '';

    lines.push(`**预估**:`);
    lines.push(
      `  ${costEmoji} 成本: $${suggestion.estimatedCost.toFixed(6)}`
    );
    lines.push(
      `  ${latencyEmoji} 延迟: ${suggestion.estimatedLatency}ms`
    );
    lines.push(
      `  ${confidenceEmoji} 置信度: ${(suggestion.confidence * 100).toFixed(0)}%`
    );

    return lines.join('\n');
  }

  /**
   * 构建详细解释
   */
  private buildSuggestionDetails(suggestion: ModelSuggestion): string {
    const lines: string[] = [];

    // 完整理由
    lines.push(`**推荐理由**:\n${suggestion.reason}\n`);

    // 模型特性
    if (suggestion.features) {
      lines.push('**模型特性**:\n');

      if (suggestion.features.maxContext >= 100000) {
        lines.push(`  ✅ 长上下文: ${suggestion.features.maxContext} tokens`);
      }

      if (suggestion.features.supportsCode) {
        lines.push('  ✅ 代码生成');
      }

      if (suggestion.features.supportsReasoning) {
        lines.push('  ✅ 深度推理');
      }

      if (suggestion.features.supportsLongContext) {
        lines.push('  ✅ 长上下文支持');
      }
    }

    return lines.join('\n');
  }

  /**
   * 格式化Prompt优化建议
   */
  formatPromptOptimization(
    original: string,
    optimized: string,
    suggestions: string[],
    options?: FormatOptions
  ): string {
    const opts = { ...DEFAULT_FORMAT_OPTIONS, ...options };
    const emoji = opts.showEmoji ? '✍️' : '';

    if (opts.format === OutputFormat.Minimal) {
      const improvement = suggestions.length > 0 ? '+10-15%' : '0%';
      const message = `Prompt 优化建议（预期提升: ${improvement}）`;
      return OUTPUT_TEMPLATES.minimal(emoji, message);
    }

    // 标准或详细格式
    const lines: string[] = [];

    lines.push(`${emoji} **Aegis Prompt 优化建议**\n`);

    // 优化建议列表
    if (suggestions.length > 0) {
      lines.push('**优化建议**:');
      suggestions.forEach((suggestion, index) => {
        lines.push(`  ${index + 1}. ${suggestion}`);
      });
      lines.push('');
    }

    // 优化后的Prompt
    lines.push('**优化后的 Prompt**:\n');
    lines.push('```');
    lines.push(optimized);
    lines.push('```');
    lines.push('');

    // 预期提升
    const improvement = this.estimateImprovement(original, optimized);
    lines.push(`**预期提升**: +${improvement}%`);
    lines.push('');

    // 操作选项
    if (opts.showActions) {
      const actions = opts.customActions || [
        PREDEFINED_ACTIONS.apply,
        PREDEFINED_ACTIONS.ignore,
        PREDEFINED_ACTIONS.customize
      ];

      lines.push('**操作**:');
      actions.forEach((action, index) => {
        const defaultMark = action.isDefault ? ' (默认)' : '';
        lines.push(
          `  ${index + 1}. ${action.emoji} ${action.label}${defaultMark} - ${action.description}`
        );
      });
    }

    return lines.join('\n');
  }

  /**
   * 格式化成本统计
   */
  formatCostStats(
    totalCost: number,
    modelBreakdown: Array<{ model: string; cost: number; calls: number }>,
    options?: FormatOptions
  ): string {
    const opts = { ...DEFAULT_FORMAT_OPTIONS, ...options };
    const emoji = opts.showEmoji ? '💰' : '';

    if (opts.format === OutputFormat.Minimal) {
      const message = `本次会话成本: $${totalCost.toFixed(6)}`;
      return OUTPUT_TEMPLATES.minimal(emoji, message);
    }

    // 标准格式
    const lines: string[] = [];

    lines.push(`${emoji} **Aegis 成本统计**\n`);

    lines.push(`**总成本**: $${totalCost.toFixed(6)}\n`);

    lines.push('**按模型统计**:\n');
    modelBreakdown.forEach((item) => {
      lines.push(
        `  ${item.model}: $${item.cost.toFixed(6)} (${item.calls} 次调用)`
      );
    });

    return lines.join('\n');
  }

  /**
   * 格式化质量评分
   */
  formatQualityScore(
    score: number,
    dimensions: {
      relevance: number;
      completeness: number;
      accuracy: number;
      clarity: number;
    },
    options?: FormatOptions
  ): string {
    const opts = { ...DEFAULT_FORMAT_OPTIONS, ...options };

    // 根据分数选择emoji
    let emoji = '📊';
    if (opts.showEmoji) {
      if (score >= 90) emoji = '🌟';
      else if (score >= 70) emoji = '✅';
      else if (score >= 50) emoji = '⚠️';
      else emoji = '❌';
    }

    if (opts.format === OutputFormat.Minimal) {
      const message = `质量评分: ${score}/100`;
      return OUTPUT_TEMPLATES.minimal(emoji, message);
    }

    // 标准格式
    const lines: string[] = [];

    lines.push(`${emoji} **Aegis 质量评估**\n`);

    lines.push(`**总分**: ${score}/100\n`);

    lines.push('**评分维度**:\n');
    lines.push(`  相关性: ${dimensions.relevance}/30`);
    lines.push(`  完整性: ${dimensions.completeness}/25`);
    lines.push(`  准确性: ${dimensions.accuracy}/25`);
    lines.push(`  清晰性: ${dimensions.clarity}/20`);

    return lines.join('\n');
  }

  /**
   * 估算优化提升
   */
  private estimateImprovement(original: string, optimized: string): number {
    // 简单估算：基于长度和结构
    const originalLength = original.length;
    const optimizedLength = optimized.length;

    // 优化后的Prompt通常更长（添加了上下文、格式等）
    if (optimizedLength > originalLength * 1.5) {
      return 15;
    } else if (optimizedLength > originalLength * 1.2) {
      return 10;
    } else {
      return 5;
    }
  }
}

/**
 * 快捷方法：格式化模型建议
 */
export function formatSuggestion(
  suggestion: ModelSuggestion,
  options?: FormatOptions
): string {
  const formatter = new OutputFormatter();
  return formatter.formatModelSuggestion(suggestion, options);
}

/**
 * 快捷方法：格式化Prompt优化
 */
export function formatPromptOpt(
  original: string,
  optimized: string,
  suggestions: string[],
  options?: FormatOptions
): string {
  const formatter = new OutputFormatter();
  return formatter.formatPromptOptimization(
    original,
    optimized,
    suggestions,
    options
  );
}
