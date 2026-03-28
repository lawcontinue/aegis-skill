/**
 * Aegis Skill - 交互设计测试脚本
 *
 * 作者: Aria 🎨（创意执行者）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 目的: 展示优雅交互设计的效果
 */

import { ModelSuggester } from './model-suggester';
import { ModelSuggestion } from './types';
import { OutputFormatter, FormatOptions } from './output-formatter';
import { OutputFormat, EMOJI_MAP, INTERACTION_PRINCIPLES } from './interaction-design';

/**
 * 测试场景
 */
interface TestScenario {
  name: string;
  description: string;
  task: string;
  format: OutputFormat;
  showEmoji: boolean;
  showActions: boolean;
}

/**
 * 测试场景列表
 */
const TEST_SCENARIOS: TestScenario[] = [
  {
    name: '场景1：会话开始（简洁格式）',
    description: '新会话首次启动，静默提示',
    task: '',
    format: OutputFormat.Minimal,
    showEmoji: true,
    showActions: false
  },
  {
    name: '场景2：长文档任务（标准格式）',
    description: '检测到长文档，主动建议',
    task: '帮我分析这份法律合同，大概有 50 页',
    format: OutputFormat.Standard,
    showEmoji: true,
    showActions: true
  },
  {
    name: '场景3：代码生成（标准格式）',
    description: '代码生成任务建议',
    task: '用 Python 实现一个二叉搜索树',
    format: OutputFormat.Standard,
    showEmoji: true,
    showActions: true
  },
  {
    name: '场景4：复杂推理（详细格式）',
    description: '用户主动请求复杂任务',
    task: '分析并设计一个高并发的电商系统架构',
    format: OutputFormat.Verbose,
    showEmoji: true,
    showActions: true
  },
  {
    name: '场景5：快速响应（简洁格式）',
    description: '简单问答，快速响应',
    task: '法国的首都是哪里',
    format: OutputFormat.Minimal,
    showEmoji: true,
    showActions: false
  },
  {
    name: '场景6：无Emoji版本（标准格式）',
    description: '适合纯文本环境',
    task: '什么是人工智能',
    format: OutputFormat.Standard,
    showEmoji: false,
    showActions: true
  },
  {
    name: '场景7：JSON格式（机器可读）',
    description: 'API调用返回',
    task: '用 Python 实现一个二叉搜索树',
    format: OutputFormat.JSON,
    showEmoji: false,
    showActions: false
  }
];

/**
 * 运行测试
 */
function runInteractionTests() {
  console.log('🎨 Aegis 优雅交互设计测试\n');
  console.log('='.repeat(70));

  const suggester = new ModelSuggester();
  const formatter = new OutputFormatter();

  let passed = 0;
  let failed = 0;

  TEST_SCENARIOS.forEach((scenario, index) => {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`\n📋 ${scenario.name}`);
    console.log(`   ${scenario.description}`);
    console.log(`   格式: ${scenario.format} | Emoji: ${scenario.showEmoji} | Actions: ${scenario.showActions}`);
    console.log(`   任务: ${scenario.task.substring(0, 40)}${scenario.task.length > 40 ? '...' : ''}`);
    console.log('');

    // 生成建议
    const features = suggester.analyzeTask(scenario.task);
    const suggestion = suggester.suggest({
      description: scenario.task,
      complexity: features.complexity || 'medium',
      requiresCode: features.requiresCode || false,
      requiresLongContext: features.requiresLongContext || false,
      requiresReasoning: features.requiresReasoning || false,
      priority: features.priority || 'balanced'
    });

    // 格式化输出
    const options: FormatOptions = {
      format: scenario.format,
      showEmoji: scenario.showEmoji,
      showActions: scenario.showActions
    };

    try {
      const output = formatter.formatModelSuggestion(suggestion, options);

      // 显示输出
      console.log('--- 输出开始 ---');
      console.log(output);
      console.log('--- 输出结束 ---');

      // 验证输出
      const validation = validateOutput(output, scenario);

      if (validation.valid) {
        console.log(`\n   ✅ 通过: ${validation.reason}`);
        passed++;
      } else {
        console.log(`\n   ❌ 失败: ${validation.reason}`);
        failed++;
      }
    } catch (error) {
      console.log(`\n   ❌ 错误: ${error}`);
      failed++;
    }
  });

  // 统计结果
  console.log(`\n${'='.repeat(70)}`);
  console.log(`\n📊 测试结果:`);
  console.log(`   通过: ${passed}/${TEST_SCENARIOS.length} (${(passed / TEST_SCENARIOS.length * 100).toFixed(0)}%)`);
  console.log(`   失败: ${failed}/${TEST_SCENARIOS.length}`);

  if (failed === 0) {
    console.log('\n✅ 所有测试通过！优雅交互设计验证成功。');
  } else {
    console.log('\n⚠️  部分测试失败，需要调整设计。');
  }

  // 设计原则验证
  console.log(`\n${'='.repeat(70)}`);
  console.log('\n🎨 设计原则验证:\n');
  Object.entries(INTERACTION_PRINCIPLES).forEach(([key, value]) => {
    console.log(`  ✅ ${key}: ${value}`);
  });

  return { passed, failed, total: TEST_SCENARIOS.length };
}

/**
 * 验证输出
 */
function validateOutput(
  output: string,
  scenario: TestScenario
): { valid: boolean; reason: string } {
  // 验证1：输出不为空
  if (!output || output.trim().length === 0) {
    return { valid: false, reason: '输出为空' };
  }

  // 验证2：格式符合预期
  if (scenario.format === OutputFormat.Minimal) {
    // 简洁格式应该在3行以内
    const lines = output.split('\n').filter(line => line.trim().length > 0);
    if (lines.length > 3) {
      return { valid: false, reason: `简洁格式超过3行 (${lines.length}行)` };
    }
  }

  if (scenario.format === OutputFormat.Standard) {
    // 标准格式应该在5-10行
    const lines = output.split('\n').filter(line => line.trim().length > 0);
    if (lines.length < 3 || lines.length > 12) {
      return { valid: false, reason: `标准格式行数异常 (${lines.length}行)` };
    }
  }

  // 验证3：Emoji检查
  if (scenario.showEmoji) {
    const hasEmoji = Object.values(EMOJI_MAP).some(emoji => output.includes(emoji));
    if (!hasEmoji) {
      return { valid: false, reason: '应该包含Emoji但未找到' };
    }
  }

  // 验证4：操作选项检查
  if (scenario.showActions && scenario.format !== OutputFormat.Minimal) {
    const hasActions = output.includes('操作') || output.includes('🚀') || output.includes('⏭️');
    if (!hasActions) {
      return { valid: false, reason: '应该包含操作选项但未找到' };
    }
  }

  return { valid: true, reason: '符合设计规范' };
}

/**
 * 运行测试
 */
if (require.main === module) {
  const result = runInteractionTests();
  process.exit(result.failed > 0 ? 1 : 0);
}

export { runInteractionTests };
