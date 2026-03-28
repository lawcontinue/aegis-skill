/**
 * Aegis Skill - 成本报告生成器
 *
 * 作者: 雅典娜 📊（量化专家）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: 成本统计报告生成
 */

import { CostStats } from './cost-tracker';
import { AggregationResult } from './cost-aggregator';

/**
 * 报告格式
 */
export type ReportFormat = 'text' | 'markdown' | 'json' | 'html';

/**
 * 报告配置
 */
export interface ReportConfig {
  /** 格式 */
  format: ReportFormat;

  /** 是否包含优化建议 */
  includeOptimization?: boolean;

  /** 时间范围 */
  timeRange?: 'today' | 'week' | 'month' | 'all';
}

/**
 * 成本报告
 */
export interface CostReport {
  /** 报告时间 */
  reportTime: string;

  /** 时间范围 */
  timeRange: string;

  /** 总览 */
  summary: {
    totalCost: number;
    totalCalls: number;
    totalTokens: number;
    avgLatency: number;
  };

  /** 按模型统计 */
  byModel: AggregationResult;

  /** 按时间统计 */
  byTime: AggregationResult;

  /** 成本趋势 */
  trends: {
    daily: Array<{ date: string; cost: number }>;
  };

  /** 优化建议 */
  optimizations?: string[];
}

/**
 * 成本报告生成器
 */
export class CostReportGenerator {
  /**
   * 生成报告
   */
  async generateReport(
    stats: CostStats,
    byModel: AggregationResult,
    byTime: AggregationResult,
    config: ReportConfig
  ): Promise<CostReport> {
    const report: CostReport = {
      reportTime: new Date().toISOString(),
      timeRange: config.timeRange || 'all',
      summary: {
        totalCost: stats.totalCost,
        totalCalls: stats.totalCalls,
        totalTokens: stats.totalTokens,
        avgLatency: stats.avgLatency
      },
      byModel,
      byTime,
      trends: this.extractTrends(byTime)
    };

    // 优化建议
    if (config.includeOptimization) {
      report.optimizations = this.generateOptimizations(stats, byModel);
    }

    return report;
  }

  /**
   * 格式化报告
   */
  formatReport(report: CostReport, format: ReportFormat): string {
    switch (format) {
      case 'text':
        return this.formatText(report);

      case 'markdown':
        return this.formatMarkdown(report);

      case 'json':
        return this.formatJson(report);

      case 'html':
        return this.formatHtml(report);

      default:
        throw new Error(`不支持的格式: ${format}`);
    }
  }

  /**
   * 文本格式
   */
  private formatText(report: CostReport): string {
    const lines: string[] = [];

    lines.push('=' .repeat(70));
    lines.push('Aegis 成本统计报告');
    lines.push('=' .repeat(70));
    lines.push('');
    lines.push(`报告时间: ${report.reportTime}`);
    lines.push(`时间范围: ${report.timeRange}`);
    lines.push('');
    lines.push('-'.repeat(70));
    lines.push('总览');
    lines.push('-'.repeat(70));
    lines.push(`总成本: $${report.summary.totalCost.toFixed(6)}`);
    lines.push(`总调用: ${report.summary.totalCalls} 次`);
    lines.push(`总Tokens: ${report.summary.totalTokens.toLocaleString()}`);
    lines.push(`平均延迟: ${report.summary.avgLatency.toFixed(0)}ms`);
    lines.push('');
    lines.push('-'.repeat(70));
    lines.push('按模型统计');
    lines.push('-'.repeat(70));

    Object.entries(report.byModel.groups)
      .sort(([, a], [, b]) => b.cost - a.cost)
      .forEach(([model, group]) => {
        lines.push(`${model}:`);
        lines.push(`  成本: $${group.cost.toFixed(6)} (${group.percentage.toFixed(1)}%)`);
        lines.push(`  调用: ${group.calls} 次`);
        lines.push(`  Tokens: ${group.tokens.toLocaleString()}`);
        lines.push(`  平均成本: $${group.avg.cost.toFixed(6)}`);
        lines.push('');
      });

    if (report.optimizations && report.optimizations.length > 0) {
      lines.push('-'.repeat(70));
      lines.push('优化建议');
      lines.push('-'.repeat(70));
      report.optimizations.forEach((opt, index) => {
        lines.push(`${index + 1}. ${opt}`);
      });
    }

    lines.push('=' .repeat(70));

    return lines.join('\n');
  }

  /**
   * Markdown 格式
   */
  private formatMarkdown(report: CostReport): string {
    const lines: string[] = [];

    lines.push('# Aegis 成本统计报告');
    lines.push('');
    lines.push(`**报告时间**: ${report.reportTime}`);
    lines.push(`**时间范围**: ${report.timeRange}`);
    lines.push('');
    lines.push('## 📊 总览');
    lines.push('');
    lines.push(`- **总成本**: $${report.summary.totalCost.toFixed(6)}`);
    lines.push(`- **总调用**: ${report.summary.totalCalls} 次`);
    lines.push(`- **总Tokens**: ${report.summary.totalTokens.toLocaleString()}`);
    lines.push(`- **平均延迟**: ${report.summary.avgLatency.toFixed(0)}ms`);
    lines.push('');
    lines.push('## 🤖 按模型统计');
    lines.push('');

    Object.entries(report.byModel.groups)
      .sort(([, a], [, b]) => b.cost - a.cost)
      .forEach(([model, group]) => {
        lines.push(`### ${model}`);
        lines.push('');
        lines.push(`- **成本**: $${group.cost.toFixed(6)} (${group.percentage.toFixed(1)}%)`);
        lines.push(`- **调用**: ${group.calls} 次`);
        lines.push(`- **Tokens**: ${group.tokens.toLocaleString()}`);
        lines.push(`- **平均成本**: $${group.avg.cost.toFixed(6)}`);
        lines.push('');
      });

    if (report.optimizations && report.optimizations.length > 0) {
      lines.push('## 💡 优化建议');
      lines.push('');
      report.optimizations.forEach((opt, index) => {
        lines.push(`${index + 1}. ${opt}`);
        lines.push('');
      });
    }

    return lines.join('\n');
  }

  /**
   * JSON 格式
   */
  private formatJson(report: CostReport): string {
    return JSON.stringify(report, null, 2);
  }

  /**
   * HTML 格式（简化版）
   */
  private formatHtml(report: CostReport): string {
    const lines: string[] = [];

    lines.push('<html>');
    lines.push('<head>');
    lines.push('<title>Aegis 成本统计报告</title>');
    lines.push('<style>');
    lines.push('body { font-family: Arial, sans-serif; margin: 20px; }');
    lines.push('h1 { color: #0B1026; }');
    lines.push('h2 { color: #B7A56B; border-bottom: 2px solid #B7A56B; padding-bottom: 10px; }');
    lines.push('.summary { background: #f5f5f5; padding: 15px; border-radius: 5px; }');
    lines.push('.stat { margin: 10px 0; }');
    lines.push('.model { margin: 20px 0; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }');
    lines.push('</style>');
    lines.push('</head>');
    lines.push('<body>');
    lines.push('<h1>Aegis 成本统计报告</h1>');
    lines.push(`<p><strong>报告时间:</strong> ${report.reportTime}</p>`);
    lines.push(`<p><strong>时间范围:</strong> ${report.timeRange}</p>`);

    lines.push('<h2>📊 总览</h2>');
    lines.push('<div class="summary">');
    lines.push(`<div class="stat"><strong>总成本:</strong> $${report.summary.totalCost.toFixed(6)}</div>`);
    lines.push(`<div class="stat"><strong>总调用:</strong> ${report.summary.totalCalls} 次</div>`);
    lines.push(`<div class="stat"><strong>总Tokens:</strong> ${report.summary.totalTokens.toLocaleString()}</div>`);
    lines.push(`<div class="stat"><strong>平均延迟:</strong> ${report.summary.avgLatency.toFixed(0)}ms</div>`);
    lines.push('</div>');

    lines.push('<h2>🤖 按模型统计</h2>');

    Object.entries(report.byModel.groups)
      .sort(([, a], [, b]) => b.cost - a.cost)
      .forEach(([model, group]) => {
        lines.push('<div class="model">');
        lines.push(`<h3>${model}</h3>`);
        lines.push(`<div class="stat"><strong>成本:</strong> $${group.cost.toFixed(6)} (${group.percentage.toFixed(1)}%)</div>`);
        lines.push(`<div class="stat"><strong>调用:</strong> ${group.calls} 次</div>`);
        lines.push(`<div class="stat"><strong>Tokens:</strong> ${group.tokens.toLocaleString()}</div>`);
        lines.push(`<div class="stat"><strong>平均成本:</strong> $${group.avg.cost.toFixed(6)}</div>`);
        lines.push('</div>');
      });

    lines.push('</body>');
    lines.push('</html>');

    return lines.join('\n');
  }

  /**
   * 提取趋势
   */
  private extractTrends(byTime: AggregationResult): {
    daily: Array<{ date: string; cost: number }>;
  } {
    const daily: Array<{ date: string; cost: number }> = [];

    Object.entries(byTime.groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([date, group]) => {
        daily.push({
          date,
          cost: group.cost
        });
      });

    return { daily };
  }

  /**
   * 生成优化建议
   */
  private generateOptimizations(
    stats: CostStats,
    byModel: AggregationResult
  ): string[] {
    const suggestions: string[] = [];

    // 1. 高成本模型建议
    const modelsByCost = Object.entries(byModel.groups).sort(
      ([, a], [, b]) => b.cost - a.cost
    );

    if (modelsByCost.length > 0) {
      const [topModel, topStats] = modelsByCost[0];

      if (topStats.percentage > 70) {
        suggestions.push(
          `💰 ${topModel} 占总成本的 ${topStats.percentage.toFixed(
            1
          )}%，考虑部分任务切换到更经济的模型`
        );
      }
    }

    // 2. 高延迟建议
    if (stats.avgLatency > 200) {
      suggestions.push(
        `⚡ 平均延迟 ${stats.avgLatency.toFixed(
          0
        )}ms 偏高，考虑使用更快的模型（如 Qwen-Flash）`
      );
    }

    // 3. Token 效率建议
    const avgTokensPerCall = stats.totalTokens / stats.totalCalls;

    if (avgTokensPerCall > 10000) {
      suggestions.push(
        `📊 平均每次调用 ${avgTokensPerCall.toLocaleString()} tokens，考虑优化 Prompt 长度或使用更长上下文的模型`
      );
    }

    // 4. 调用频率建议
    if (stats.totalCalls > 1000) {
      suggestions.push(
        `🔄 总调用 ${stats.totalCalls} 次，考虑批量处理或缓存机制`
      );
    }

    return suggestions;
  }
}
