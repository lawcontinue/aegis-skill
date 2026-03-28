/**
 * Aegis Skill - 错误处理系统（Crit 条件 2）
 *
 * 作者: Code 💻 + Shield 🛡️
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 目的: 完善所有异常路径的错误处理
 * 验收标准: 所有异常路径都有处理
 */

/**
 * Aegis 错误类型
 */
export enum AegisErrorType {
  // 服务错误
  ServiceNotReady = 'SERVICE_NOT_READY',
  ServiceAlreadyRunning = 'SERVICE_ALREADY_RUNNING',
  ServiceStartupFailed = 'SERVICE_STARTUP_FAILED',
  ServiceShutdownFailed = 'SERVICE_SHUTDOWN_FAILED',

  // 配置错误
  ConfigLoadFailed = 'CONFIG_LOAD_FAILED',
  ConfigSaveFailed = 'CONFIG_SAVE_FAILED',
  ConfigInvalid = 'CONFIG_INVALID',

  // 推荐错误
  RecommendationFailed = 'RECOMMENDATION_FAILED',
  RecommendationInvalid = 'RECOMMENDATION_INVALID',
  NoMatchingModel = 'NO_MATCHING_MODEL',

  // 健康检查错误
  HealthCheckFailed = 'HEALTH_CHECK_FAILED',

  // 成本统计错误
  CostTrackingFailed = 'COST_TRACKING_FAILED',

  // 质量评估错误
  QualityEvaluationFailed = 'QUALITY_EVALUATION_FAILED'
}

/**
 * Aegis 自定义错误
 */
export class AegisError extends Error {
  constructor(
    public type: AegisErrorType,
    message: string,
    public readonly details?: any
  ) {
    super(message);
    this.name = 'AegisError';
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      name: this.name,
      type: this.type,
      message: this.message,
      details: this.details,
      stack: this.stack
    };
  }
}

/**
 * 错误处理器
 */
export class ErrorHandler {
  /**
   * 处理错误并返回用户友好的消息
   */
  static handleError(error: unknown): AegisError {
    // 已经是 AegisError
    if (error instanceof AegisError) {
      return error;
    }

    // 标准错误
    if (error instanceof Error) {
      // 检查错误代码（Node.js 文件系统错误）
      const err = error as any;

      // 文件系统错误（ENOENT, EACCES 等）
      if (err.code === 'ENOENT' || err.code === 'EACCES') {
        return new AegisError(
          AegisErrorType.ConfigLoadFailed,
          `配置文件访问失败: ${error.message}`,
          { code: err.code, path: err.path, originalError: error.message }
        );
      }

      // 配置相关错误
      if (error.message.includes('config') ||
          error.message.includes('JSON') ||
          error.message.includes('配置')) {
        return new AegisError(
          AegisErrorType.ConfigLoadFailed,
          `配置加载失败: ${error.message}`,
          { originalError: error.message }
        );
      }

      // 超时错误
      if (error.message.includes('timeout') || error.message.includes('超时')) {
        return new AegisError(
          AegisErrorType.RecommendationFailed,
          `推荐超时: ${error.message}`,
          { originalError: error.message }
        );
      }

      // 默认推荐错误
      return new AegisError(
        AegisErrorType.RecommendationFailed,
        error.message,
        { originalError: error.message, stack: error.stack }
      );
    }

    // 其他类型错误
    return new AegisError(
      AegisErrorType.RecommendationFailed,
      String(error),
      { originalError: String(error) }
    );
  }

  /**
   * 验证服务状态
   */
  static validateServiceStatus(
    currentStatus: string,
    expectedStatus: string[],
    operation: string
  ): void {
    if (!expectedStatus.includes(currentStatus)) {
      throw new AegisError(
        AegisErrorType.ServiceNotReady,
        `服务状态异常，无法执行 ${operation} (当前: ${currentStatus}, 期望: ${expectedStatus.join(' 或 ')})`,
        { currentStatus, expectedStatus, operation }
      );
    }
  }

  /**
   * 验证配置
   */
  static validateConfig(config: any, requiredFields: string[]): void {
    for (const field of requiredFields) {
      if (!config[field]) {
        throw new AegisError(
          AegisErrorType.ConfigInvalid,
          `配置缺少必需字段: ${field}`,
          { missingField: field, requiredFields }
        );
      }
    }
  }

  /**
   * 验证推荐结果
   */
  static validateRecommendation(recommendation: any): void {
    if (!recommendation) {
      throw new AegisError(
        AegisErrorType.RecommendationInvalid,
        '推荐结果为空',
        { recommendation }
      );
    }

    if (!recommendation.model) {
      throw new AegisError(
        AegisErrorType.NoMatchingModel,
        '推荐结果缺少模型信息',
        { recommendation }
      );
    }

    if (!recommendation.reason) {
      throw new AegisError(
        AegisErrorType.RecommendationInvalid,
        '推荐结果缺少推荐理由',
        { recommendation }
      );
    }

    if (typeof recommendation.confidence !== 'number') {
      throw new AegisError(
        AegisErrorType.RecommendationInvalid,
        '推荐结果缺少置信度',
        { recommendation }
      );
    }

    if (recommendation.confidence < 0 || recommendation.confidence > 1) {
      throw new AegisError(
        AegisErrorType.RecommendationInvalid,
        `置信度超出范围 [0, 1]: ${recommendation.confidence}`,
        { recommendation }
      );
    }
  }

  /**
   * 包装异步函数，自动处理错误
   */
  static async wrapAsync<T>(
    fn: () => Promise<T>,
    errorType: AegisErrorType,
    context: string
  ): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      throw new AegisError(
        errorType,
        `${context} 失败: ${error instanceof Error ? error.message : String(error)}`,
        { originalError: error }
      );
    }
  }

  /**
   * 包装同步函数，自动处理错误
   */
  static wrapSync<T>(
    fn: () => T,
    errorType: AegisErrorType,
    context: string
  ): T {
    try {
      return fn();
    } catch (error) {
      throw new AegisError(
        errorType,
        `${context} 失败: ${error instanceof Error ? error.message : String(error)}`,
        { originalError: error }
      );
    }
  }
}

/**
 * 错误日志记录器
 */
export class ErrorLogger {
  private errors: Array<{
    timestamp: Date;
    error: AegisError;
    context?: any;
  }> = [];

  /**
   * 记录错误
   */
  log(error: AegisError, context?: any) {
    this.errors.push({
      timestamp: new Date(),
      error,
      context
    });

    // 控制台输出（开发环境）
    if (process.env.NODE_ENV !== 'production') {
      console.error('❌ Aegis Error:', {
        type: error.type,
        message: error.message,
        details: error.details,
        context
      });
    }
  }

  /**
   * 获取所有错误
   */
  getErrors() {
    return this.errors;
  }

  /**
   * 按类型获取错误
   */
  getErrorsByType(type: AegisErrorType) {
    return this.errors.filter(e => e.error.type === type);
  }

  /**
   * 清除错误日志
   */
  clear() {
    this.errors = [];
  }

  /**
   * 获取错误统计
   */
  getStats() {
    const stats: Record<string, number> = {};

    for (const entry of this.errors) {
      const type = entry.error.type;
      stats[type] = (stats[type] || 0) + 1;
    }

    return {
      total: this.errors.length,
      byType: stats
    };
  }
}

// 全局错误日志实例
export const globalErrorLogger = new ErrorLogger();
