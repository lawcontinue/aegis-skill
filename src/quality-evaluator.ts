/**
 * Aegis Skill - 质量评估器（完整实现）
 *
 * 作者: Crit ⚖️（批判者）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: 响应质量评估（4 维度评分）
 */

import { ConfigManager } from './config';

/**
 * 质量评分
 */
export interface QualityScore {
  /** 总分（0-100） */
  total: number;

  /** 相关性（0-30） */
  relevance: number;

  /** 完整性（0-25） */
  completeness: number;

  /** 准确性（0-25） */
  accuracy: number;

  /** 清晰性（0-20） */
  clarity: number;

  /** 评分时间 */
  timestamp: number;
}

/**
 * 质量评估结果
 */
export interface QualityEvaluation {
  /** 评分 */
  score: QualityScore;

  /** 时间戳 */
  timestamp: number;

  /** 改进建议 */
  suggestions?: string[];

  /** 评估详情 */
  details?: {
    /** 相关性分析 */
    relevance: {
      promptKeywords: string[];
      responseKeywords: string[];
      overlap: number;
    };

    /** 完整性检查 */
    completeness: {
      addressedQuestions: number;
      totalQuestions: number;
      missingAspects: string[];
    };

    /** 准确性指标 */
    accuracy: {
      factualStatements: number;
      uncertainStatements: number;
      contradictions: number;
    };

    /** 清晰性分析 */
    clarity: {
      avgSentenceLength: number;
      complexSentences: number;
      ambiguityCount: number;
    };
  };
}

/**
 * 评估选项
 */
export interface EvaluationOptions {
  /** 是否生成详细分析 */
  detailed?: boolean;

  /** 是否生成改进建议 */
  includeSuggestions?: boolean;

  /** 自定义权重 */
  weights?: {
    relevance: number;
    completeness: number;
    accuracy: number;
    clarity: number;
  };
}

/**
 * 质量评估器（完整实现）
 */
export class QualityEvaluator {
  public initialized: boolean = false;

  // 默认权重
  private readonly defaultWeights = {
    relevance: 30,
    completeness: 25,
    accuracy: 25,
    clarity: 20
  };

  constructor(private config: ConfigManager) {}

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    this.initialized = true;
    console.log('✅ 质量评估器已初始化');
  }

  async shutdown(): Promise<void> {
    this.initialized = false;
    console.log('✅ 质量评估器已关闭');
  }

  /**
   * 评估响应质量
   */
  async evaluate(
    prompt: string,
    response: string,
    options: EvaluationOptions = {}
  ): Promise<QualityEvaluation> {
    if (!this.initialized) {
      throw new Error('QualityEvaluator not initialized');
    }

    // 生成详细分析
    const details = options.detailed ? this.generateDetailedAnalysis(prompt, response) : undefined;

    // 计算各维度得分
    const relevance = this.evaluateRelevance(prompt, response, details?.relevance);
    const completeness = this.evaluateCompleteness(prompt, response, details?.completeness);
    const accuracy = this.evaluateAccuracy(response, details?.accuracy);
    const clarity = this.evaluateClarity(response, details?.clarity);

    // 应用自定义权重
    const weights = options.weights || this.defaultWeights;

    // 计算总分（加权平均）
    const total =
      (relevance * weights.relevance +
        completeness * weights.completeness +
        accuracy * weights.accuracy +
        clarity * weights.clarity) /
      (weights.relevance + weights.completeness + weights.accuracy + weights.clarity);

    const score: QualityScore = {
      total: Math.round(total),
      relevance: Math.round(relevance),
      completeness: Math.round(completeness),
      accuracy: Math.round(accuracy),
      clarity: Math.round(clarity),
      timestamp: Date.now()
    };

    // 生成改进建议
    const suggestions =
      options.includeSuggestions !== false
        ? this.generateSuggestions(score, details)
        : undefined;

    return {
      score,
      timestamp: Date.now(),
      suggestions,
      details
    };
  }

  /**
   * 评估相关性（0-30 分）
   */
  private evaluateRelevance(
    prompt: string,
    response: string,
    details?: { overlap: number }
  ): number {
    let score = 15; // 基础分

    // 关键词重叠度
    const promptWords = this.extractKeywords(prompt);
    const responseWords = this.extractKeywords(response);

    const overlap =
      promptWords.filter(word => responseWords.includes(word)).length / Math.max(promptWords.length, 1);

    // 相关性加分
    score += overlap * 15;

    // 响应长度惩罚（太短或太长）
    const responseLength = response.length;
    if (responseLength < 50) {
      score -= 5; // 太短
    } else if (responseLength > 5000) {
      score -= 3; // 太长（可能离题）
    }

    return Math.max(0, Math.min(30, score));
  }

  /**
   * 评估完整性（0-25 分）
   */
  private evaluateCompleteness(
    prompt: string,
    response: string,
    details?: { addressedQuestions: number; totalQuestions: number }
  ): number {
    let score = 15; // 基础分

    // 检测问题
    const questions = this.extractQuestions(prompt);
    const answeredQuestions = questions.filter(q =>
      response.toLowerCase().includes(q.toLowerCase().substring(0, 10))
    ).length;

    if (questions.length > 0) {
      const answerRate = answeredQuestions / questions.length;
      score += answerRate * 10;
    } else {
      // 没有问题，检查响应完整性
      const responseSentences = response.split(/[.!?]+/).filter(s => s.trim().length > 0);

      if (responseSentences.length >= 3) {
        score += 5;
      }

      if (response.length > 200) {
        score += 5;
      }
    }

    return Math.max(0, Math.min(25, score));
  }

  /**
   * 评估准确性（0-25 分）
   */
  private evaluateAccuracy(response: string, details?: { contradictions: number }): number {
    let score = 20; // 基础分

    // 检测矛盾
    const contradictions = this.detectContradictions(response);

    if (contradictions > 0) {
      score -= contradictions * 5;
    }

    // 检测不确定性标记
    const uncertaintyMarkers = ['可能', '也许', '大概', '应该', '估计'];
    const hasUncertainty = uncertaintyMarkers.some(marker => response.includes(marker));

    if (hasUncertainty) {
      score -= 2;
    }

    return Math.max(0, Math.min(25, score));
  }

  /**
   * 评估清晰性（0-20 分）
   */
  private evaluateClarity(response: string, details?: { ambiguityCount: number }): number {
    let score = 15; // 基础分

    // 句子长度分析
    const sentences = response.split(/[.!?]+/).filter(s => s.trim().length > 0);

    if (sentences.length > 0) {
      const avgLength = sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length;

      // 理想句子长度 50-100 字符
      if (avgLength >= 50 && avgLength <= 100) {
        score += 3;
      } else if (avgLength > 150) {
        score -= 3; // 句子过长
      }
    }

    // 检测模糊语言
    const vagueMarkers = ['东西', '那个', '某些', '一些', '之类的'];
    const vagueCount = vagueMarkers.filter(marker => response.includes(marker)).length;

    score -= vagueCount * 2;

    return Math.max(0, Math.min(20, score));
  }

  /**
   * 提取关键词
   */
  private extractKeywords(text: string): string[] {
    // 简化实现：提取有意义的词汇
    const words = text
      .toLowerCase()
      .replace(/[^\w\s\u4e00-\u9fa5]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2);

    // 去重
    return [...new Set(words)];
  }

  /**
   * 提取问题
   */
  private extractQuestions(text: string): string[] {
    const questions: string[] = [];

    // 检测问号结尾的句子
    const sentences = text.split(/[.!?。？！]+/);
    sentences.forEach(s => {
      const trimmed = s.trim();
      if (trimmed.endsWith('?') || trimmed.endsWith('？')) {
        questions.push(trimmed);
      }
    });

    return questions;
  }

  /**
   * 检测矛盾
   */
  private detectContradictions(text: string): number {
    // 简化实现：检测明显的矛盾标记
    const contradictionMarkers = [
      '但是',
      '然而',
      '相反',
      '尽管',
      '不过',
      '另一方面'
    ];

    let count = 0;
    contradictionMarkers.forEach(marker => {
      if (text.includes(marker)) {
        count++;
      }
    });

    // 检测"是"和"不是"同时出现
    const hasIs = text.includes('是');
    const hasNot = text.includes('不') || text.includes('不是');

    if (hasIs && hasNot) {
      count++;
    }

    return count;
  }

  /**
   * 生成详细分析
   */
  private generateDetailedAnalysis(prompt: string, response: string) {
    const promptKeywords = this.extractKeywords(prompt);
    const responseKeywords = this.extractKeywords(response);
    const overlap = promptKeywords.filter(k => responseKeywords.includes(k)).length;

    const questions = this.extractQuestions(prompt);
    const addressedQuestions = questions.filter(q =>
      response.toLowerCase().includes(q.toLowerCase().substring(0, 10))
    ).length;

    const sentences = response.split(/[.!?。？！]+/).filter(s => s.trim().length > 0);
    const avgSentenceLength = sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length;
    const complexSentences = sentences.filter(s => s.length > 100).length;

    return {
      relevance: {
        promptKeywords: promptKeywords.slice(0, 10),
        responseKeywords: responseKeywords.slice(0, 10),
        overlap
      },
      completeness: {
        addressedQuestions,
        totalQuestions: questions.length,
        missingAspects: []
      },
      accuracy: {
        factualStatements: sentences.length,
        uncertainStatements: response.includes('可能') || response.includes('也许') ? 1 : 0,
        contradictions: this.detectContradictions(response)
      },
      clarity: {
        avgSentenceLength,
        complexSentences,
        ambiguityCount: 0
      }
    };
  }

  /**
   * 生成改进建议
   */
  private generateSuggestions(score: QualityScore, details?: any): string[] {
    const suggestions: string[] = [];

    // 相关性建议
    if (score.relevance < 20) {
      suggestions.push('📌 响应与问题相关性不足，建议更直接地回答问题');
    }

    // 完整性建议
    if (score.completeness < 18) {
      suggestions.push('📋 响应不够完整，建议检查是否回答了所有问题');
    }

    // 准确性建议
    if (score.accuracy < 18) {
      suggestions.push('⚠️ 响应可能包含矛盾或不确定性，建议审查事实陈述');
    }

    // 清晰性建议
    if (score.clarity < 15) {
      suggestions.push('🔍 响应不够清晰，建议简化句子结构，避免模糊语言');
    }

    return suggestions;
  }
}
