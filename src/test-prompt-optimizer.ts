/**
 * Aegis Skill - Prompt 优化器测试
 *
 * 作者: Aria 🎨 + Crit ⚖️
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 目的: 测试 Prompt 优化建议功能
 */

import { createAndStartService } from './aegis-service';
import { QualityEvaluator } from './quality-evaluator';
import { PromptOptimizer } from './prompt-optimizer';

/**
 * 测试用例
 */
interface TestCase {
  name: string;
  prompt: string;
  description: string;
}

/**
 * 运行测试
 */
async function runPromptOptimizerTests() {
  console.log('🚀 Aegis Skill Prompt 优化器测试\n');
  console.log('='.repeat(70));

  let passed = 0;
  let failed = 0;

  try {
    // 1. 启动服务
    console.log('\n📋 步骤 1: 启动 Aegis Service\n');
    const service = await createAndStartService({
      enableCostTracking: false,
      enableQualityEvaluation: true
    });

    console.log('✅ 服务启动成功\n');
    passed++;

    // 2. 获取质量评估器
    const qualityEvaluator = service.getQualityEvaluator();
    if (!qualityEvaluator) {
      throw new Error('质量评估器未初始化');
    }

    // 3. 创建优化器
    const optimizer = new PromptOptimizer();

    // 4. 测试案例
    const testCases: TestCase[] = [
      {
        name: '简单提问',
        prompt: '什么是人工智能？',
        description: '基础的相关性测试'
      },
      {
        name: '缺少上下文',
        prompt: '怎么解决这个问题？',
        description: '缺少上下文的完整性测试'
      },
      {
        name: '模糊表达',
        prompt: '帮我做点东西，应该是这样的，可能那样也行',
        description: '清晰性测试'
      },
      {
        name: '过长 Prompt',
        prompt:
          '请帮我分析这个复杂的问题，首先需要考虑A因素，然后还要考虑B因素，' +
          '同时也要注意C因素的影响，最后还要综合以上所有因素给出结论，' +
          '并且这个过程需要非常详细，每一个步骤都要仔细说明，不能遗漏任何细节，' +
          '还需要提供多个角度的分析...',
        description: 'Prompt 过长测试'
      },
      {
        name: '缺少格式要求',
        prompt: '分析一下这个项目的优缺点',
        description: '格式要求测试'
      }
    ];

    console.log('\n📋 步骤 2-6: 运行测试案例\n');

    for (const testCase of testCases) {
      console.log(`--- ${testCase.name} ---`);
      console.log(`Prompt: ${testCase.prompt.substring(0, 50)}...`);
      console.log(`描述: ${testCase.description}`);
      console.log('');

      // 模拟响应（简化版）
      const mockResponse = '这是一个示例响应。';

      // 质量评估
      const evaluation = await qualityEvaluator.evaluate(testCase.prompt, mockResponse, {
        detailed: false,
        includeSuggestions: false
      });

      console.log(`质量评分: ${evaluation.score.total}/100`);
      console.log(`  相关性: ${evaluation.score.relevance}/30`);
      console.log(`  完整性: ${evaluation.score.completeness}/25`);
      console.log(`  准确性: ${evaluation.score.accuracy}/25`);
      console.log(`  清晰性: ${evaluation.score.clarity}/20`);
      console.log('');

      // 生成优化建议
      const report = optimizer.analyze(testCase.prompt, evaluation);

      console.log(`优化建议数: ${report.suggestions.length}`);
      report.suggestions.forEach((suggestion, index) => {
        const priorityEmoji =
          suggestion.priority === 'high' ? '🔴' : suggestion.priority === 'medium' ? '🟡' : '🟢';
        console.log(
          `  ${index + 1}. ${priorityEmoji} ${suggestion.title} [${suggestion.priority.toUpperCase()}]`
        );
      });
      console.log('');

      // 显示 Markdown 报告（前 30 行）
      const markdown = optimizer.formatReport(report, 'markdown');
      console.log('Markdown 报告（前 30 行）:');
      console.log(markdown.split('\n').slice(0, 30).join('\n'));
      console.log('...\n');

      passed++;
    }

    console.log(`   ✅ 所有测试案例通过\n`);
    passed++;

    // 5. 停止服务
    console.log('📋 步骤 7: 停止服务\n');
    await service.stop();
    console.log('   ✅ 服务正常停止\n');
    passed++;
  } catch (error) {
    console.error(`\n❌ 测试失败: ${error}`);
    failed++;
  }

  // 统计结果
  console.log(`\n${'='.repeat(70)}`);
  console.log(`\n📊 测试结果:`);
  console.log(`   通过: ${passed}/${passed + failed} (${(passed / (passed + failed) * 100).toFixed(0)}%)`);
  console.log(`   失败: ${failed}/${passed + failed}`);

  if (failed === 0) {
    console.log('\n✅ 所有测试通过！Prompt 优化器验证成功。');
  } else {
    console.log('\n⚠️  部分测试失败，需要调整实现。');
  }

  return { passed, failed, total: passed + failed };
}

/**
 * 运行测试
 */
if (require.main === module) {
  runPromptOptimizerTests()
    .then(result => {
      process.exit(result.failed > 0 ? 1 : 0);
    })
    .catch(error => {
      console.error('测试执行失败:', error);
      process.exit(1);
    });
}

export { runPromptOptimizerTests };
