/**
 * Aegis Skill - 评分标准
 *
 * 作者: Crit ⚖️（批判者）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: 质量评估评分标准
 */

import { QualityScore } from './quality-evaluator';

/**
 * 评分等级
 */
export enum GradeLevel {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  F = 'F'
}

/**
 * 等级描述
 */
export interface GradeDescription {
  /** 等级 */
  grade: GradeLevel;

  /** 分数范围 */
  range: [number, number];

  /** 描述 */
  description: string;

  /** 建议 */
  suggestion: string;
}

/**
 * 评分标准
 */
export class ScoringRubric {
  /**
   * 等级标准
   */
  private static readonly GRADES: GradeDescription[] = [
    {
      grade: GradeLevel.A,
      range: [90, 100],
      description: '优秀 - 响应质量极高，满足所有要求',
      suggestion: '保持当前质量标准'
    },
    {
      grade: GradeLevel.B,
      range: [80, 89],
      description: '良好 - 响应质量高，大部分要求满足',
      suggestion: '有少量改进空间，可优化细节'
    },
    {
      grade: GradeLevel.C,
      range: [70, 79],
      description: '中等 - 响应质量一般，部分要求未满足',
      suggestion: '需要明显改进，建议针对性优化'
    },
    {
      grade: GradeLevel.D,
      range: [60, 69],
      description: '及格 - 响应质量偏低，多项要求未满足',
      suggestion: '需要全面改进，建议重新生成'
    },
    {
      grade: GradeLevel.F,
      range: [0, 59],
      description: '不及格 - 响应质量差，严重不满足要求',
      suggestion: '必须重新生成或人工介入'
    }
  ];

  /**
   * 维度标准
   */
  private static readonly DIMENSION_STANDARDS = {
    relevance: {
      excellent: [27, 30],
      good: [22, 26],
      fair: [17, 21],
      poor: [0, 16]
    },
    completeness: {
      excellent: [23, 25],
      good: [18, 22],
      fair: [13, 17],
      poor: [0, 12]
    },
    accuracy: {
      excellent: [23, 25],
      good: [18, 22],
      fair: [13, 17],
      poor: [0, 12]
    },
    clarity: {
      excellent: [18, 20],
      good: [14, 17],
      fair: [10, 13],
      poor: [0, 9]
    }
  };

  /**
   * 获取等级
   */
  static getGrade(score: number): GradeDescription {
    for (const grade of this.GRADES) {
      if (score >= grade.range[0] && score <= grade.range[1]) {
        return grade;
      }
    }

    // 默认返回最低等级
    return this.GRADES[this.GRADES.length - 1];
  }

  /**
   * 评估总分
   */
  static evaluateScore(score: QualityScore): {
    grade: GradeLevel;
    description: GradeDescription;
    dimensionGrades: {
      relevance: GradeLevel;
      completeness: GradeLevel;
      accuracy: GradeLevel;
      clarity: GradeLevel;
    };
  } {
    const description = this.getGrade(score.total);

    // 评估各维度
    const dimensionGrades = {
      relevance: this.getDimensionGrade('relevance', score.relevance),
      completeness: this.getDimensionGrade('completeness', score.completeness),
      accuracy: this.getDimensionGrade('accuracy', score.accuracy),
      clarity: this.getDimensionGrade('clarity', score.clarity)
    };

    return {
      grade: description.grade,
      description,
      dimensionGrades
    };
  }

  /**
   * 获取维度等级
   */
  private static getDimensionGrade(dimension: keyof typeof ScoringRubric.DIMENSION_STANDARDS, score: number): GradeLevel {
    const standards = this.DIMENSION_STANDARDS[dimension];

    if (score >= standards.excellent[0]) {
      return GradeLevel.A;
    } else if (score >= standards.good[0]) {
      return GradeLevel.B;
    } else if (score >= standards.fair[0]) {
      return GradeLevel.C;
    } else {
      return GradeLevel.D;
    }
  }

  /**
   * 格式化分数
   */
  static formatScore(score: QualityScore): string {
    const evaluation = this.evaluateScore(score);

    const lines: string[] = [];

    lines.push(`总分: ${score.total}/100 (${evaluation.grade})`);
    lines.push('');

    lines.push('各维度得分:');
    lines.push(`  相关性: ${score.relevance}/30 (${evaluation.dimensionGrades.relevance})`);
    lines.push(`  完整性: ${score.completeness}/25 (${evaluation.dimensionGrades.completeness})`);
    lines.push(`  准确性: ${score.accuracy}/25 (${evaluation.dimensionGrades.accuracy})`);
    lines.push(`  清晰性: ${score.clarity}/20 (${evaluation.dimensionGrades.clarity})`);

    return lines.join('\n');
  }

  /**
   * 生成评分报告
   */
  static generateReport(score: QualityScore): string {
    const evaluation = this.evaluateScore(score);

    const lines: string[] = [];

    lines.push('='.repeat(70));
    lines.push('质量评估报告');
    lines.push('='.repeat(70));
    lines.push('');
    lines.push(`总分: ${score.total}/100`);
    lines.push(`等级: ${evaluation.grade} - ${evaluation.description.description}`);
    lines.push('');
    lines.push(`建议: ${evaluation.description.suggestion}`);
    lines.push('');
    lines.push('-'.repeat(70));
    lines.push('各维度详情');
    lines.push('-'.repeat(70));
    lines.push('');

    // 相关性
    lines.push(`📌 相关性 (${score.relevance}/30)`);
    lines.push(`   等级: ${evaluation.dimensionGrades.relevance}`);
    lines.push(`   ${this.getDimensionDescription('relevance', score.relevance)}`);
    lines.push('');

    // 完整性
    lines.push(`📋 完整性 (${score.completeness}/25)`);
    lines.push(`   等级: ${evaluation.dimensionGrades.completeness}`);
    lines.push(`   ${this.getDimensionDescription('completeness', score.completeness)}`);
    lines.push('');

    // 准确性
    lines.push(`⚠️  准确性 (${score.accuracy}/25)`);
    lines.push(`   等级: ${evaluation.dimensionGrades.accuracy}`);
    lines.push(`   ${this.getDimensionDescription('accuracy', score.accuracy)}`);
    lines.push('');

    // 清晰性
    lines.push(`🔍 清晰性 (${score.clarity}/20)`);
    lines.push(`   等级: ${evaluation.dimensionGrades.clarity}`);
    lines.push(`   ${this.getDimensionDescription('clarity', score.clarity)}`);

    lines.push('');
    lines.push('='.repeat(70));

    return lines.join('\n');
  }

  /**
   * 获取维度描述
   */
  private static getDimensionDescription(dimension: string, score: number): string {
    const standards = this.DIMENSION_STANDARDS[dimension as keyof typeof ScoringRubric.DIMENSION_STANDARDS];

    if (score >= standards.excellent[0]) {
      return '优秀 - 完全满足要求';
    } else if (score >= standards.good[0]) {
      return '良好 - 基本满足要求';
    } else if (score >= standards.fair[0]) {
      return '中等 - 部分满足要求';
    } else {
      return '较差 - 不满足要求';
    }
  }

  /**
   * 验证分数
   */
  static validateScore(score: QualityScore): boolean {
    if (score.total < 0 || score.total > 100) {
      return false;
    }

    if (score.relevance < 0 || score.relevance > 30) {
      return false;
    }

    if (score.completeness < 0 || score.completeness > 25) {
      return false;
    }

    if (score.accuracy < 0 || score.accuracy > 25) {
      return false;
    }

    if (score.clarity < 0 || score.clarity > 20) {
      return false;
    }

    return true;
  }
}
