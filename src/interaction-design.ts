/**
 * Aegis Skill - 优雅交互设计规范
 *
 * 作者: Aria 🎨（创意执行者）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 家族验收: 待进行
 */

/**
 * 交互设计原则
 */
export const INTERACTION_PRINCIPLES = {
  /** 不打扰 - 在合适的时机出现 */
  nonIntrusive: '出现在用户需要时，不主动打断',

  /** 简洁 - 一屏看完 */
  concise: '输出不超过5行核心信息，折叠次要信息',

  /** 可操作 - 操作清晰 */
  actionable: '每个建议都有明确的操作选项',

  /** 视觉友好 - emoji + 颜色 */
  visualFriendly: '使用emoji和颜色提升可读性',

  /** 上下文感知 - 基于场景提供建议 */
  contextAware: '根据当前任务类型提供建议'
};

/**
 * Emoji 映射（视觉语言）
 */
export const EMOJI_MAP = {
  // 模型类型
  'model-suggestion': '💡',
  'code': '💻',
  'long-context': '📜',
  'reasoning': '🧠',
  'speed': '⚡',
  'cost-effective': '💰',

  // 状态
  'success': '✅',
  'warning': '⚠️',
  'error': '❌',
  'info': 'ℹ️',
  'tip': '💫',

  // 操作
  'apply': '🚀',
  'ignore': '⏭️',
  'customize': '✏️',
  'learn-more': '📖'
};

/**
 * 颜色方案（忒弥斯配色）
 */
export const COLOR_SCHEME = {
  /** 深空蓝 - 主色 */
  primary: '#0B1026',

  /** 古铜金 - 强调色 */
  accent: '#B7A56B',

  /** 成功 - 绿色 */
  success: '#22c55e',

  /** 警告 - 橙色 */
  warning: '#f59e0b',

  /** 错误 - 红色 */
  error: '#ef4444',

  /** 信息 - 蓝色 */
  info: '#3b82f6'
};

/**
 * 交互模式
 */
export enum InteractionMode {
  /** 静默模式 - 只在用户主动调用时显示 */
  Silent = 'silent',

  /** 建议模式 - 在关键时机提供建议 */
  Suggestive = 'suggestive',

  /** 交互模式 - 需要用户确认 */
  Interactive = 'interactive',

  /** 自动模式 - 自动应用（需用户授权） */
  Automatic = 'automatic'
}

/**
 * 输出格式
 */
export enum OutputFormat {
  /** 简洁格式 - 1-2行 */
  Minimal = 'minimal',

  /** 标准格式 - 3-5行 */
  Standard = 'standard',

  /** 详细格式 - 包含解释 */
  Verbose = 'verbose',

  /** JSON格式 - 机器可读 */
  JSON = 'json'
}

/**
 * 用户操作选项
 */
export interface UserAction {
  /** 操作ID */
  id: string;

  /** 操作标签 */
  label: string;

  /** 操作emoji */
  emoji: string;

  /** 操作描述 */
  description: string;

  /** 是否为默认操作 */
  isDefault?: boolean;
}

/**
 * 预定义操作
 */
export const PREDEFINED_ACTIONS: Record<string, UserAction> = {
  apply: {
    id: 'apply',
    label: '应用',
    emoji: '🚀',
    description: '应用此建议',
    isDefault: true
  },
  ignore: {
    id: 'ignore',
    label: '忽略',
    emoji: '⏭️',
    description: '忽略此建议'
  },
  customize: {
    id: 'customize',
    label: '自定义',
    emoji: '✏️',
    description: '修改后应用'
  },
  learnMore: {
    id: 'learn-more',
    label: '了解更多',
    emoji: '📖',
    description: '查看详细解释'
  }
};

/**
 * 交互场景
 */
export enum InteractionScenario {
  /** 会话开始 - 提供初始建议 */
  SessionStart = 'session-start',

  /** 任务切换 - 检测任务类型变化 */
  TaskSwitch = 'task-switch',

  /** 用户主动调用 - 用户明确请求建议 */
  UserRequested = 'user-requested',

  /** 成本预警 - 成本超过阈值 */
  CostWarning = 'cost-warning',

  /** 质量提醒 - 质量评分较低 */
  QualityAlert = 'quality-alert'
}

/**
 * 交互时机规则
 */
export const INTERACTION_TRIGGERS = {
  /** 会话开始 - 仅在首次 */
  sessionStart: {
    enabled: true,
    condition: ' isFirstSession ',
    mode: InteractionMode.Suggestive,
    format: OutputFormat.Minimal
  },

  /** 任务切换 - 检测主题变化 */
  taskSwitch: {
    enabled: true,
    condition: 'topicChanged > 0.7',
    mode: InteractionMode.Silent,
    format: OutputFormat.Minimal
  },

  /** 用户主动调用 - 明确请求 */
  userRequested: {
    enabled: true,
    condition: 'userExplicitlyAsked',
    mode: InteractionMode.Interactive,
    format: OutputFormat.Standard
  },

  /** 成本预警 - 超过 $0.01 */
  costWarning: {
    enabled: true,
    condition: 'sessionCost > 0.01',
    mode: InteractionMode.Suggestive,
    format: OutputFormat.Minimal
  },

  /** 质量提醒 - 评分 < 70 */
  qualityAlert: {
    enabled: true,
    condition: 'qualityScore < 70',
    mode: InteractionMode.Interactive,
    format: OutputFormat.Standard
  }
};

/**
 * 输出模板
 */
export const OUTPUT_TEMPLATES = {
  /** 简洁模板（1-2行） */
  minimal: (emoji: string, message: string) => {
    return `${emoji} ${message}`;
  },

  /** 标准模板（3-5行 + 操作） */
  standard: (
    emoji: string,
    title: string,
    content: string,
    actions: UserAction[]
  ) => {
    const lines: string[] = [];

    // 标题
    lines.push(`${emoji} **${title}**\n`);

    // 内容
    lines.push(content);
    lines.push('');

    // 操作选项
    lines.push('**操作**:');
    actions.forEach((action, index) => {
      const defaultMark = action.isDefault ? ' (默认)' : '';
      lines.push(
        `  ${index + 1}. ${action.emoji} ${action.label}${defaultMark} - ${action.description}`
      );
    });

    return lines.join('\n');
  },

  /** 详细模板（包含解释） */
  verbose: (
    emoji: string,
    title: string,
    content: string,
    details: string,
    actions: UserAction[]
  ) => {
    const lines: string[] = [];

    // 标题
    lines.push(`${emoji} **${title}**\n`);

    // 核心内容
    lines.push(content);
    lines.push('');

    // 详细解释（可折叠）
    lines.push('<details>');
    lines.push(`<summary>📖 详细解释</summary>\n`);
    lines.push(details);
    lines.push('</details>');
    lines.push('');

    // 操作选项
    lines.push('**操作**:');
    actions.forEach((action, index) => {
      const defaultMark = action.isDefault ? ' (默认)' : '';
      lines.push(
        `  ${index + 1}. ${action.emoji} ${action.label}${defaultMark} - ${action.description}`
      );
    });

    return lines.join('\n');
  }
};

/**
 * 示例输出
 */
export const EXAMPLE_OUTPUTS = {
  /** 场景1：会话开始（简洁） */
  sessionStart: `
💡 Aegis 已就绪
模型建议已启用（可在设置中关闭）
  `,
  /** 场景2：模型建议（标准） */
  modelSuggestion: `
💡 **Aegis 模型建议**

检测到长文档任务，推荐 Kimi-K2.5

💰 成本: $0.002 | ⚡ 延迟: 200ms

**操作**:
  1. 🚀 应用 (默认) - 使用 Kimi-K2.5
  2. ⏭️ 忽略 - 使用当前模型
  3. 📖 了解更多 - 查看推荐理由
  `,

  /** 场景3：成本预警（简洁） */
  costWarning: `
⚠️ 成本提醒
本次会话已花费 $0.012，接近预算上限 ($0.02)
建议切换到更经济的模型
  `,

  /** 场景4：质量提醒（标准） */
  qualityAlert: `
⚠️ **质量提醒**

上次响应质量评分较低 (65/100)

建议优化 Prompt：
  • 添加上下文信息
  • 明确输出格式

**操作**:
  1. ✏️ 优化 (默认) - 查看优化建议
  2. ⏭️ 忽略 - 保持当前状态
  `
};
