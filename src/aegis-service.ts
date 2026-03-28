/**
 * Aegis Skill - 核心服务
 *
 * 作者: Code 💻（程序员）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: Aegis 智能优化系统的核心服务
 */

import { EventEmitter } from 'events';
import { RecommendationEngine } from './recommendation-engine';
import { ConfigManager } from './config';
import { HealthChecker } from './health-check';
import { CostTracker } from './cost-tracker';
import { QualityEvaluator } from './quality-evaluator';

/**
 * 服务状态
 */
export enum ServiceStatus {
  Stopped = 'stopped',
  Starting = 'starting',
  Running = 'running',
  Stopping = 'stopping',
  Error = 'error'
}

/**
 * 服务配置
 */
export interface AegisServiceConfig {
  /** 配置文件路径 */
  configPath?: string;

  /** 是否启用成本统计 */
  enableCostTracking?: boolean;

  /** 是否启用质量评估 */
  enableQualityEvaluation?: boolean;

  /** 健康检查间隔（毫秒） */
  healthCheckInterval?: number;
}

/**
 * Aegis 核心服务
 */
export class AegisService extends EventEmitter {
  private status: ServiceStatus = ServiceStatus.Stopped;
  private configManager: ConfigManager;
  private recommendationEngine: RecommendationEngine;
  private healthChecker: HealthChecker;
  private costTracker?: CostTracker;
  private qualityEvaluator?: QualityEvaluator;
  private healthCheckTimer?: NodeJS.Timeout;

  /**
   * 构造函数
   */
  constructor(private config: AegisServiceConfig = {}) {
    super();

    // 初始化配置管理器
    this.configManager = new ConfigManager(config.configPath);

    // 初始化推荐引擎
    this.recommendationEngine = new RecommendationEngine(this.configManager);

    // 初始化健康检查器
    this.healthChecker = new HealthChecker();

    // 可选：成本统计
    if (config.enableCostTracking !== false) {
      this.costTracker = new CostTracker(this.configManager);
    }

    // 可选：质量评估
    if (config.enableQualityEvaluation !== false) {
      this.qualityEvaluator = new QualityEvaluator(this.configManager);
    }
  }

  /**
   * 启动服务
   */
  async start(): Promise<void> {
    if (this.status !== ServiceStatus.Stopped) {
      throw new Error(`Service is not stopped (current: ${this.status})`);
    }

    this.status = ServiceStatus.Starting;
    this.emit('starting');

    try {
      // 1. 加载配置
      await this.configManager.load();
      this.emit('config-loaded');

      // 2. 启动推荐引擎
      await this.recommendationEngine.initialize();
      this.emit('engine-ready');

      // 3. 启动成本统计（如果启用）
      if (this.costTracker) {
        await this.costTracker.initialize();
        this.emit('cost-tracker-ready');
      }

      // 4. 启动质量评估（如果启用）
      if (this.qualityEvaluator) {
        await this.qualityEvaluator.initialize();
        this.emit('quality-evaluator-ready');
      }

      // 5. 启动健康检查
      this.startHealthCheck();

      // 6. 服务就绪
      this.status = ServiceStatus.Running;
      this.emit('ready');

      console.log('✅ Aegis Service 已启动');
    } catch (error) {
      this.status = ServiceStatus.Error;
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * 停止服务
   */
  async stop(): Promise<void> {
    if (this.status !== ServiceStatus.Running) {
      throw new Error(`Service is not running (current: ${this.status})`);
    }

    this.status = ServiceStatus.Stopping;
    this.emit('stopping');

    try {
      // 1. 停止健康检查
      this.stopHealthCheck();

      // 2. 停止推荐引擎
      await this.recommendationEngine.shutdown();

      // 3. 停止成本统计
      if (this.costTracker) {
        await this.costTracker.shutdown();
      }

      // 4. 停止质量评估
      if (this.qualityEvaluator) {
        await this.qualityEvaluator.shutdown();
      }

      // 5. 保存配置
      await this.configManager.save();

      // 6. 服务已停止
      this.status = ServiceStatus.Stopped;
      this.emit('stopped');

      console.log('✅ Aegis Service 已停止');
    } catch (error) {
      this.status = ServiceStatus.Error;
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * 请求推荐
   */
  async recommend(task: {
    description: string;
    complexity?: 'low' | 'medium' | 'high';
    requiresCode?: boolean;
    requiresLongContext?: boolean;
    requiresReasoning?: boolean;
    priority?: 'speed' | 'balanced' | 'quality';
  }) {
    if (this.status !== ServiceStatus.Running) {
      throw new Error(`Service is not running (current: ${this.status})`);
    }

    return this.recommendationEngine.recommend(task);
  }

  /**
   * 获取服务状态
   */
  getStatus(): ServiceStatus {
    return this.status;
  }

  /**
   * 获取服务信息
   */
  getInfo() {
    return {
      status: this.status,
      uptime: this.getUptime(),
      version: '1.0.0',
      features: {
        costTracking: !!this.costTracker,
        qualityEvaluation: !!this.qualityEvaluator
      }
    };
  }

  /**
   * 获取运行时间（秒）
   */
  private getUptime(): number {
    // 简化实现，实际应该记录启动时间
    return 0;
  }

  /**
   * 启动健康检查
   */
  private startHealthCheck(): void {
    const interval = this.config.healthCheckInterval || 30000; // 默认 30 秒

    this.healthCheckTimer = setInterval(async () => {
      try {
        const health = await this.healthChecker.check({
          recommendationEngine: this.recommendationEngine,
          costTracker: this.costTracker,
          qualityEvaluator: this.qualityEvaluator
        });

        if (!health.healthy) {
          this.emit('health-warning', health);
        }

        this.emit('health-check', health);
      } catch (error) {
        this.emit('health-error', error);
      }
    }, interval);
  }

  /**
   * 停止健康检查
   */
  private stopHealthCheck(): void {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
      this.healthCheckTimer = undefined;
    }
  }

  /**
   * 重新加载配置
   */
  async reloadConfig(): Promise<void> {
    await this.configManager.reload();
    this.emit('config-reloaded');
  }

  /**
   * 获取成本统计（如果启用）
   */
  getCostTracker(): CostTracker | undefined {
    return this.costTracker;
  }

  /**
   * 获取质量评估器（如果启用）
   */
  getQualityEvaluator(): QualityEvaluator | undefined {
    return this.qualityEvaluator;
  }
}

/**
 * 快捷方法：创建并启动服务
 */
export async function createAndStartService(
  config?: AegisServiceConfig
): Promise<AegisService> {
  const service = new AegisService(config);
  await service.start();
  return service;
}
