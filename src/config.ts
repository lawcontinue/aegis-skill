/**
 * Aegis Skill - 配置管理器
 *
 * 作者: Code 💻（程序员）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 描述: 配置管理和热重载
 */

import { promises as fs } from 'fs';
import * as path from 'path';

/**
 * 模型配置
 */
export interface ModelConfig {
  /** 模型ID */
  id: string;

  /** 提供商 */
  provider: string;

  /** 显示名称 */
  displayName: string;

  /** 最大上下文 */
  maxContext: number;

  /** 输入成本（每1K tokens） */
  inputCost: number;

  /** 输出成本（每1K tokens） */
  outputCost: number;

  /** 平均延迟（ms） */
  avgLatency: number;

  /** 是否支持代码 */
  supportsCode: boolean;

  /** 是否支持长上下文 */
  supportsLongContext: boolean;

  /** 是否支持推理 */
  supportsReasoning: boolean;
}

/**
 * 用户偏好配置
 */
export interface UserPreferences {
  /** 默认优先级 */
  defaultPriority: 'speed' | 'balanced' | 'quality';

  /** 成本阈值（美元） */
  costThreshold: number;

  /** 是否启用成本统计 */
  enableCostTracking: boolean;

  /** 是否启用质量评估 */
  enableQualityEvaluation: boolean;

  /** 推荐格式 */
  recommendationFormat: 'minimal' | 'standard' | 'verbose';
}

/**
 * 完整配置
 */
export interface AegisConfig {
  /** 版本 */
  version: string;

  /** 模型配置 */
  models: ModelConfig[];

  /** 用户偏好 */
  preferences: UserPreferences;
}

/**
 * 默认配置
 */
const DEFAULT_CONFIG: AegisConfig = {
  version: '1.0.0',
  models: [
    {
      id: 'kimi-k2.5',
      provider: 'moonshot',
      displayName: 'Kimi-K2.5',
      maxContext: 262000,
      inputCost: 0.001,
      outputCost: 0.002,
      avgLatency: 200,
      supportsCode: true,
      supportsLongContext: true,
      supportsReasoning: false
    },
    {
      id: 'deepseek-coder',
      provider: 'deepseek',
      displayName: 'DeepSeek-Coder',
      maxContext: 16000,
      inputCost: 0.0001,
      outputCost: 0.0002,
      avgLatency: 150,
      supportsCode: true,
      supportsLongContext: false,
      supportsReasoning: false
    },
    {
      id: 'deepseek-reasoner',
      provider: 'deepseek',
      displayName: 'DeepSeek-Reasoner',
      maxContext: 64000,
      inputCost: 0.0005,
      outputCost: 0.001,
      avgLatency: 250,
      supportsCode: false,
      supportsLongContext: false,
      supportsReasoning: true
    },
    {
      id: 'qwen-flash',
      provider: 'qwen',
      displayName: 'Qwen-Flash',
      maxContext: 8000,
      inputCost: 0.00001,
      outputCost: 0.00002,
      avgLatency: 80,
      supportsCode: false,
      supportsLongContext: false,
      supportsReasoning: false
    },
    {
      id: 'qwen-3.5-plus',
      provider: 'qwen',
      displayName: 'Qwen-3.5-Plus',
      maxContext: 32000,
      inputCost: 0.0005,
      outputCost: 0.001,
      avgLatency: 150,
      supportsCode: true,
      supportsLongContext: false,
      supportsReasoning: false
    }
  ],
  preferences: {
    defaultPriority: 'balanced',
    costThreshold: 0.02,
    enableCostTracking: true,
    enableQualityEvaluation: true,
    recommendationFormat: 'standard'
  }
};

/**
 * 配置管理器
 */
export class ConfigManager {
  private config: AegisConfig;
  private configPath: string;
  private loaded: boolean = false;

  /**
   * 构造函数
   */
  constructor(configPath?: string) {
    this.configPath = configPath || path.join(process.cwd(), 'aegis-config.json');
    this.config = JSON.parse(JSON.stringify(DEFAULT_CONFIG)); // Deep clone
  }

  /**
   * 加载配置
   */
  async load(): Promise<void> {
    try {
      const exists = await fs.access(this.configPath).then(
        () => true,
        () => false
      );

      if (exists) {
        const content = await fs.readFile(this.configPath, 'utf-8');
        const userConfig = JSON.parse(content);

        // 合并配置
        this.config = this.mergeConfig(DEFAULT_CONFIG, userConfig);
      } else {
        // 创建默认配置文件
        await this.save();
      }

      this.loaded = true;
      console.log(`✅ 配置已加载: ${this.configPath}`);
    } catch (error) {
      console.error('❌ 加载配置失败:', error);
      throw error;
    }
  }

  /**
   * 保存配置
   */
  async save(): Promise<void> {
    try {
      const content = JSON.stringify(this.config, null, 2);
      await fs.writeFile(this.configPath, content, 'utf-8');
      console.log(`✅ 配置已保存: ${this.configPath}`);
    } catch (error) {
      console.error('❌ 保存配置失败:', error);
      throw error;
    }
  }

  /**
   * 重新加载配置
   */
  async reload(): Promise<void> {
    await this.load();
  }

  /**
   * 获取完整配置
   */
  getConfig(): AegisConfig {
    return this.config;
  }

  /**
   * 获取模型配置
   */
  getModel(modelId: string): ModelConfig | undefined {
    return this.config.models.find(m => m.id === modelId);
  }

  /**
   * 获取所有模型
   */
  getAllModels(): ModelConfig[] {
    return this.config.models;
  }

  /**
   * 获取用户偏好
   */
  getPreferences(): UserPreferences {
    return this.config.preferences;
  }

  /**
   * 更新用户偏好
   */
  async updatePreferences(
    preferences: Partial<UserPreferences>
  ): Promise<void> {
    this.config.preferences = {
      ...this.config.preferences,
      ...preferences
    };

    await this.save();
  }

  /**
   * 添加模型
   */
  async addModel(model: ModelConfig): Promise<void> {
    const exists = this.config.models.some(m => m.id === model.id);

    if (exists) {
      throw new Error(`模型 ${model.id} 已存在`);
    }

    this.config.models.push(model);
    await this.save();
  }

  /**
   * 删除模型
   */
  async removeModel(modelId: string): Promise<void> {
    const index = this.config.models.findIndex(m => m.id === modelId);

    if (index === -1) {
      throw new Error(`模型 ${modelId} 不存在`);
    }

    this.config.models.splice(index, 1);
    await this.save();
  }

  /**
   * 合并配置
   */
  private mergeConfig(
    base: AegisConfig,
    user: Partial<AegisConfig>
  ): AegisConfig {
    return {
      ...base,
      ...user,
      models: user.models || base.models,
      preferences: {
        ...base.preferences,
        ...user.preferences
      }
    };
  }

  /**
   * 验证配置
   */
  validate(): boolean {
    // 简化验证
    return (
      this.config.models.length > 0 &&
      this.config.preferences.costThreshold >= 0
    );
  }
}
