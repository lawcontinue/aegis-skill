/**
 * Aegis Skill - 健康检查器
 *
 * 作者: Code 💻（程序员）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: 服务健康检查
 */

/**
 * 健康检查结果
 */
export interface HealthCheckResult {
  /** 是否健康 */
  healthy: boolean;

  /** 检查时间 */
  timestamp: number;

  /** 各组件状态 */
  components: {
    /** 推荐引擎 */
    recommendationEngine?: ComponentHealth;

    /** 成本统计 */
    costTracker?: ComponentHealth;

    /** 质量评估 */
    qualityEvaluator?: ComponentHealth;
  };

  /** 总体状态 */
  status: 'ok' | 'degraded' | 'down';

  /** 错误信息 */
  errors?: string[];
}

/**
 * 组件健康状态
 */
export interface ComponentHealth {
  /** 是否健康 */
  healthy: boolean;

  /** 状态 */
  status: 'ok' | 'degraded' | 'down';

  /** 延迟（ms） */
  latency?: number;

  /** 错误信息 */
  error?: string;

  /** 元数据 */
  metadata?: Record<string, any>;
}

/**
 * 健康检查依赖
 */
export interface HealthCheckDependencies {
  /** 推荐引擎 */
  recommendationEngine?: {
    initialized: boolean;
    getStats?: () => any;
  };

  /** 成本统计 */
  costTracker?: {
    initialized: boolean;
    getStats?: () => any;
  };

  /** 质量评估 */
  qualityEvaluator?: {
    initialized: boolean;
    getStats?: () => any;
  };
}

/**
 * 健康检查器
 */
export class HealthChecker {
  /**
   * 执行健康检查
   */
  async check(deps: HealthCheckDependencies): Promise<HealthCheckResult> {
    const result: HealthCheckResult = {
      healthy: true,
      timestamp: Date.now(),
      components: {},
      status: 'ok',
      errors: []
    };

    // 1. 检查推荐引擎
    if (deps.recommendationEngine) {
      try {
        const start = Date.now();

        result.components.recommendationEngine = this.checkComponent(
          deps.recommendationEngine.initialized,
          {
            latency: Date.now() - start
          }
        );

        if (!result.components.recommendationEngine.healthy) {
          result.healthy = false;
        }
      } catch (error) {
        result.components.recommendationEngine = {
          healthy: false,
          status: 'down',
          error: String(error)
        };
        result.healthy = false;
        result.errors?.push(`推荐引擎: ${error}`);
      }
    }

    // 2. 检查成本统计
    if (deps.costTracker) {
      try {
        const start = Date.now();

        result.components.costTracker = this.checkComponent(
          deps.costTracker.initialized,
          {
            latency: Date.now() - start
          }
        );

        // 成本统计不是关键组件，不影响整体健康状态
      } catch (error) {
        result.components.costTracker = {
          healthy: false,
          status: 'down',
          error: String(error)
        };
        result.errors?.push(`成本统计: ${error}`);
      }
    }

    // 3. 检查质量评估
    if (deps.qualityEvaluator) {
      try {
        const start = Date.now();

        result.components.qualityEvaluator = this.checkComponent(
          deps.qualityEvaluator.initialized,
          {
            latency: Date.now() - start
          }
        );

        // 质量评估不是关键组件，不影响整体健康状态
      } catch (error) {
        result.components.qualityEvaluator = {
          healthy: false,
          status: 'down',
          error: String(error)
        };
        result.errors?.push(`质量评估: ${error}`);
      }
    }

    // 4. 计算总体状态
    result.status = this.calculateOverallStatus(result);

    return result;
  }

  /**
   * 检查单个组件
   */
  private checkComponent(
    initialized: boolean,
    metadata?: Record<string, any>
  ): ComponentHealth {
    if (!initialized) {
      return {
        healthy: false,
        status: 'down',
        error: '未初始化'
      };
    }

    return {
      healthy: true,
      status: 'ok',
      metadata
    };
  }

  /**
   * 计算总体状态
   */
  private calculateOverallStatus(result: HealthCheckResult): 'ok' | 'degraded' | 'down' {
    // 如果推荐引擎不健康，整体为 down
    if (
      result.components.recommendationEngine &&
      !result.components.recommendationEngine.healthy
    ) {
      return 'down';
    }

    // 如果有非关键组件不健康，整体为 degraded
    const hasDegraded =
      (result.components.costTracker && !result.components.costTracker.healthy) ||
      (result.components.qualityEvaluator &&
        !result.components.qualityEvaluator.healthy);

    if (hasDegraded) {
      return 'degraded';
    }

    return 'ok';
  }

  /**
   * 快速检查（仅检查推荐引擎）
   */
  async quickCheck(
    recommendationEngine?: { initialized: boolean }
  ): Promise<boolean> {
    if (!recommendationEngine || !recommendationEngine.initialized) {
      return false;
    }

    return true;
  }

  /**
   * 格式化健康检查结果为JSON
   */
  toJSON(result: HealthCheckResult): string {
    return JSON.stringify(result, null, 2);
  }

  /**
   * 格式化健康检查结果为人类可读
   */
  toHumanReadable(result: HealthCheckResult): string {
    const lines: string[] = [];

    lines.push(`健康检查: ${result.status.toUpperCase()}`);
    lines.push(`时间: ${new Date(result.timestamp).toISOString()}`);
    lines.push('');

    // 推荐引擎
    if (result.components.recommendationEngine) {
      const comp = result.components.recommendationEngine;
      const status = comp.healthy ? '✅' : '❌';
      lines.push(`${status} 推荐引擎: ${comp.status}`);
      if (comp.latency !== undefined) {
        lines.push(`   延迟: ${comp.latency}ms`);
      }
    }

    // 成本统计
    if (result.components.costTracker) {
      const comp = result.components.costTracker;
      const status = comp.healthy ? '✅' : '❌';
      lines.push(`${status} 成本统计: ${comp.status}`);
    }

    // 质量评估
    if (result.components.qualityEvaluator) {
      const comp = result.components.qualityEvaluator;
      const status = comp.healthy ? '✅' : '❌';
      lines.push(`${status} 质量评估: ${comp.status}`);
    }

    // 错误
    if (result.errors && result.errors.length > 0) {
      lines.push('');
      lines.push('⚠️  错误:');
      result.errors.forEach(error => {
        lines.push(`   - ${error}`);
      });
    }

    return lines.join('\n');
  }
}
