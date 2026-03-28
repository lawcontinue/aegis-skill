/**
 * Aegis Skill - 质量报告生成器
 *
 * 作者: Crit ⚖️（批判者）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: 质量评估报告生成
 */

import { QualityEvaluation, QualityScore } from './quality-evaluator';
import { ScoringRubric } from './scoring-rubric';

/**
 * 报告格式
 */
export type QualityReportFormat = 'text' | 'markdown' | 'json';

/**
 * 质量报告
 */
export interface QualityReport {
  /** 报告时间 */
  reportTime: string;

  /** 评分 */
  score: QualityScore;

  /** 等级 */
  grade: string;

  /** 建议 */
  suggestions: string[];

  /** 详细分析 */
  details?: any;
}

/**
 * 质量报告生成器
 */
export class QualityReportGenerator {
  /**
   * 生成报告
   */
  generateReport(evaluation: QualityEvaluation): QualityReport {
    const gradeInfo = ScoringRubric.evaluateScore(evaluation.score);

    return {
      reportTime: new Date(evaluation.timestamp).toISOString(),
      score: evaluation.score,
      grade: gradeInfo.grade,
      suggestions: evaluation.suggestions || [],
      details: evaluation.details
    };
  }

  /**
   * 格式化报告
   */
  formatReport(report: QualityReport, format: QualityReportFormat): string {
    switch (format) {
      case 'text':
        return this.formatText(report);

      case 'markdown':
        return this.formatMarkdown(report);

      case 'json':
        return this.formatJson(report);

      default:
        throw new Error(`不支持的格式: ${format}`);
    }
  }

  /**
   * 文本格式
   */
  private formatText(report: QualityReport): string {
    const lines: string[] = [];

    lines.push('=' .repeat(70));
    lines.push('Aegis 质量评估报告');
    lines.push('=' .repeat(70));
    lines.push('');
    lines.push(`报告时间: ${report.reportTime}`);
    lines.push('');

    lines.push('-'.repeat(70));
    lines.push('评分总览');
    lines.push('-'.repeat(70));
    lines.push(ScoringRubric.formatScore(report.score));
    lines.push('');

    if (report.suggestions.length > 0) {
      lines.push('-'.repeat(70));
      lines.push('改进建议');
      lines.push('-'.repeat(70));
      report.suggestions.forEach((suggestion, index) => {
        lines.push(`${index + 1}. ${suggestion}`);
      });
      lines.push('');
    }

    if (report.details) {
      lines.push('-'.repeat(70));
      lines.push('详细分析');
      lines.push('-'.repeat(70));

      // 相关性分析
      if (report.details.relevance) {
        const rel = report.details.relevance;
        lines.push('📌 相关性分析:');
        lines.push(`  Prompt 关键词: ${rel.promptKeywords.join(', ')}`);
        lines.push(`  Response 关键词: ${rel.responseKeywords.join(', ')}`);
        lines.push(`  重叠度: ${((rel.overlap / Math.max(rel.promptKeywords.length, 1)) * 100).toFixed(0)}%`);
        lines.push('');
      }

      // 完整性分析
      if (report.details.completeness) {
        const comp = report.details.completeness;
        lines.push('📋 完整性分析:');
        lines.push(`  已回答问题: ${comp.addressedQuestions}/${comp.totalQuestions}`);
        if (comp.missingAspects.length > 0) {
          lines.push(`  缺失方面: ${comp.missingAspects.join(', ')}`);
        }
        lines.push('');
      }

      // 准确性分析
      if (report.details.accuracy) {
        const acc = report.details.accuracy;
        lines.push('⚠️  准确性分析:');
        lines.push(`  事实陈述: ${acc.factualStatements} 句`);
        lines.push(`  不确定陈述: ${acc.uncertainStatements} 句`);
        lines.push(`  矛盾检测: ${acc.contradictions} 处`);
        lines.push('');
      }

      // 清晰性分析
      if (report.details.clarity) {
        const cla = report.details.clarity;
        lines.push('🔍 清晰性分析:');
        lines.push(`  平均句长: ${cla.avgSentenceLength.toFixed(0)} 字符`);
        lines.push(`  复杂句子: ${cla.complexSentences} 句`);
        lines.push(`  模糊表达: ${cla.ambiguityCount} 处`);
        lines.push('');
      }
    }

    lines.push('=' .repeat(70));

    return lines.join('\n');
  }

  /**
   * Markdown 格式
   */
  private formatMarkdown(report: QualityReport): string {
    const lines: string[] = [];

    lines.push('# Aegis 质量评估报告');
    lines.push('');
    lines.push(`**报告时间**: ${report.reportTime}`);
    lines.push('');
    lines.push('## 📊 评分总览');
    lines.push('');
    lines.push(`**总分**: ${report.score.total}/100 (${report.grade})`);
    lines.push('');
    lines.push('### 各维度得分');
    lines.push('');
    lines.push(`| 维度 | 得分 | 满分 | 等级 |`);
    lines.push(`|------|------|------|------|`);
    lines.push(`| 📌 相关性 | ${report.score.relevance} | 30 | ${this.getDimensionGrade(
      'relevance',
      report.score.relevance
    )} |`);
    lines.push(`| 📋 完整性 | ${report.score.completeness} | 25 | ${this.getDimensionGrade(
      'completeness',
      report.score.completeness
    )} |`);
    lines.push(`| ⚠️  准确性 | ${report.score.accuracy} | 25 | ${this.getDimensionGrade(
      'accuracy',
      report.score.accuracy
    )} |`);
    lines.push(`| 🔍 清晰性 | ${report.score.clarity} | 20 | ${this.getDimensionGrade(
      'clarity',
      report.score.clarity
    )} |`);
    lines.push('');

    if (report.suggestions.length > 0) {
      lines.push('## 💡 改进建议');
      lines.push('');
      report.suggestions.forEach((suggestion, index) => {
        lines.push(`${index + 1}. ${suggestion}`);
        lines.push('');
      });
    }

    if (report.details) {
      lines.push('## 📈 详细分析');
      lines.push('');

      if (report.details.relevance) {
        lines.push('### 📌 相关性分析');
        lines.push('');
        const rel = report.details.relevance;
        lines.push(`- **Prompt 关键词**: ${rel.promptKeywords.join(', ')}`);
        lines.push(`- **Response 关键词**: ${rel.responseKeywords.join(', ')}`);
        lines.push(`- **重叠度**: ${((rel.overlap / Math.max(rel.promptKeywords.length, 1)) * 100).toFixed(
          0
        )}%`);
        lines.push('');
      }

      if (report.details.completeness) {
        lines.push('### 📋 完整性分析');
        lines.push('');
        const comp = report.details.completeness;
        lines.push(`- **已回答问题**: ${comp.addressedQuestions}/${comp.totalQuestions}`);
        if (comp.missingAspects.length > 0) {
          lines.push(`- **缺失方面**: ${comp.missingAspects.join(', ')}`);
        }
        lines.push('');
      }

      if (report.details.accuracy) {
        lines.push('### ⚠️  准确性分析');
        lines.push('');
        const acc = report.details.accuracy;
        lines.push(`- **事实陈述**: ${acc.factualStatements} 句`);
        lines.push(`- **不确定陈述**: ${acc.uncertainStatements} 句`);
        lines.push(`- **矛盾检测**: ${acc.contradictions} 处`);
        lines.push('');
      }

      if (report.details.clarity) {
        lines.push('### 🔍 清晰性分析');
        lines.push('');
        const cla = report.details.clarity;
        lines.push(`- **平均句长**: ${cla.avgSentenceLength.toFixed(0)} 字符`);
        lines.push(`- **复杂句子**: ${cla.complexSentences} 句`);
        lines.push(`- **模糊表达**: ${cla.ambiguityCount} 处`);
        lines.push('');
      }
    }

    return lines.join('\n');
  }

  /**
   * JSON 格式
   */
  private formatJson(report: QualityReport): string {
    return JSON.stringify(report, null, 2);
  }

  /**
   * 获取维度等级
   */
  private getDimensionGrade(dimension: string, score: number): string {
    if (dimension === 'relevance') {
      if (score >= 27) return 'A';
      if (score >= 22) return 'B';
      if (score >= 17) return 'C';
      return 'D';
    } else if (dimension === 'completeness') {
      if (score >= 23) return 'A';
      if (score >= 18) return 'B';
      if (score >= 13) return 'C';
      return 'D';
    } else if (dimension === 'accuracy') {
      if (score >= 23) return 'A';
      if (score >= 18) return 'B';
      if (score >= 13) return 'C';
      return 'D';
    } else if (dimension === 'clarity') {
      if (score >= 18) return 'A';
      if (score >= 14) return 'B';
      if (score >= 10) return 'C';
      return 'D';
    }
    return '?';
  }
}
