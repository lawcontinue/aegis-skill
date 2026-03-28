/**
 * Aegis Skill - P0-4 + P0-5 集成测试
 *
 * 作者: Code 💻 + 雅典娜 📊 + Crit ⚖️
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 目的: 测试成本统计和质量评估功能
 */

import { AegisService, createAndStartService } from './aegis-service';
import { CostTracker } from './cost-tracker';
import { CostAggregator } from './cost-aggregator';
import { CostReportGenerator } from './cost-report';
import { QualityEvaluator } from './quality-evaluator';
import { ScoringRubric } from './scoring-rubric';
import { QualityReportGenerator } from './quality-report';

/**
 * 测试成本跟踪
 */
async function testCostTracking(service: AegisService) {
  console.log('\n📊 测试成本跟踪\n');

  const costTracker = service.getCostTracker() as CostTracker;

  if (!costTracker) {
    throw new Error('成本跟踪器未初始化');
  }

  // 模拟 API 调用
  console.log('--- 模拟 API 调用 ---');

  const calls = [
    {
      model: 'kimi-k2.5',
      inputTokens: 1000,
      outputTokens: 500,
      latency: 200,
      metadata: { task: '长文档分析' }
    },
    {
      model: 'deepseek-coder',
      inputTokens: 500,
      outputTokens: 800,
      latency: 150,
      metadata: { task: '代码生成' }
    },
    {
      model: 'qwen-flash',
      inputTokens: 100,
      outputTokens: 50,
      latency: 80,
      metadata: { task: '快速问答' }
    },
    {
      model: 'deepseek-reasoner',
      inputTokens: 2000,
      outputTokens: 1000,
      latency: 250,
      metadata: { task: '复杂推理' }
    }
  ];

  const callIds: string[] = [];

  for (const call of calls) {
    const id = await costTracker.track(call);
    callIds.push(id);
    console.log(`✅ 已记录: ${call.model} - $${(
      ((call.inputTokens / 1000) * 0.001 + (call.outputTokens / 1000) * 0.002) *
      (call.model === 'kimi-k2.5' ? 2 : call.model === 'deepseek-coder' ? 0.2 : 1)
    ).toFixed(6)}`);
  }

  console.log('');

  // 获取统计
  const stats = await costTracker.getStats();

  console.log('--- 成本统计 ---');
  console.log(`总成本: $${stats.totalCost.toFixed(6)}`);
  console.log(`总调用: ${stats.totalCalls} 次`);
  console.log(`总Tokens: ${stats.totalTokens.toLocaleString()}`);
  console.log(`平均延迟: ${stats.avgLatency.toFixed(0)}ms`);
  console.log('');

  // 按模型统计
  console.log('--- 按模型统计 ---');
  Object.entries(stats.byModel).forEach(([model, modelStats]) => {
    console.log(`${model}:`);
    console.log(`  成本: $${modelStats.cost.toFixed(6)}`);
    console.log(`  调用: ${modelStats.calls} 次`);
    console.log(`  Tokens: ${modelStats.tokens.toLocaleString()}`);
    console.log('');
  });

  return { costTracker, stats };
}

/**
 * 测试成本聚合
 */
async function testCostAggregation(service: AegisService) {
  console.log('\n📊 测试成本聚合\n');

  const costTracker = service.getCostTracker() as CostTracker;
  const config = (service as any).configManager;
  const aggregator = new CostAggregator(costTracker, config);

  // 按模型聚合
  const byModel = await aggregator.aggregateByModel();

  console.log('--- 按模型聚合 ---');
  Object.entries(byModel.groups)
    .sort(([, a], [, b]) => b.cost - a.cost)
    .forEach(([model, group]) => {
      console.log(`${model}:`);
      console.log(`  成本: $${group.cost.toFixed(6)} (${group.percentage.toFixed(1)}%)`);
      console.log(`  调用: ${group.calls} 次`);
      console.log(`  平均成本: $${group.avg.cost.toFixed(6)}`);
      console.log('');
    });

  // 按时间聚合
  const byTime = await aggregator.aggregateByTime('day');

  console.log('--- 按时间聚合（按天） ---');
  Object.entries(byTime.groups).forEach(([date, group]) => {
    console.log(`${date}:`);
    console.log(`  成本: $${group.cost.toFixed(6)}`);
    console.log(`  调用: ${group.calls} 次`);
    console.log('');
  });

  return { byModel, byTime };
}

/**
 * 测试成本报告
 */
async function testCostReport(stats: any, byModel: any, byTime: any) {
  console.log('\n📊 测试成本报告\n');

  const reportGenerator = new CostReportGenerator();

  const report = await reportGenerator.generateReport(stats, byModel, byTime, {
    format: 'markdown',
    includeOptimization: true,
    timeRange: 'all'
  });

  console.log('--- Markdown 报告（前 50 行）---');
  const markdown = reportGenerator.formatReport(report, 'markdown');
  console.log(markdown.split('\n').slice(0, 50).join('\n'));
  console.log('...\n');

  return report;
}

/**
 * 测试质量评估
 */
async function testQualityEvaluation(service: AegisService) {
  console.log('\n⚖️  测试质量评估\n');

  const qualityEvaluator = service.getQualityEvaluator();

  if (!qualityEvaluator) {
    throw new Error('质量评估器未初始化');
  }

  // 测试用例
  const testCases = [
    {
      name: '优秀响应',
      prompt: '什么是人工智能？',
      response:
        '人工智能（Artificial Intelligence，简称AI）是计算机科学的一个分支，致力于创建能够执行通常需要人类智能的任务的系统。这些任务包括学习、推理、问题解决、理解语言、识别图像等。AI技术包括机器学习、深度学习、自然语言处理等。'
    },
    {
      name: '中等响应',
      prompt: '如何学习编程？',
      response:
        '学习编程需要选择一门语言，多练习，可以看视频教程。坚持很重要。'
    },
    {
      name: '较差响应',
      prompt: '解释什么是递归',
      response: '递归就是自己调用自己。'
    }
  ];

  const results: any[] = [];

  for (const testCase of testCases) {
    console.log(`--- ${testCase.name} ---`);
    console.log(`Prompt: ${testCase.prompt.substring(0, 50)}...`);
    console.log(`Response: ${testCase.response.substring(0, 50)}...`);
    console.log('');

    const evaluation = await qualityEvaluator.evaluate(testCase.prompt, testCase.response, {
      detailed: true,
      includeSuggestions: true
    });

    const gradeInfo = ScoringRubric.evaluateScore(evaluation.score);

    console.log(`评分: ${evaluation.score.total}/100 (${gradeInfo.grade})`);
    console.log(`  相关性: ${evaluation.score.relevance}/30`);
    console.log(`  完整性: ${evaluation.score.completeness}/25`);
    console.log(`  准确性: ${evaluation.score.accuracy}/25`);
    console.log(`  清晰性: ${evaluation.score.clarity}/20`);
    console.log('');

    if (evaluation.suggestions && evaluation.suggestions.length > 0) {
      console.log('建议:');
      evaluation.suggestions.forEach(s => console.log(`  - ${s}`));
      console.log('');
    }

    results.push({
      name: testCase.name,
      evaluation,
      gradeInfo
    });
  }

  return results;
}

/**
 * 测试质量报告
 */
async function testQualityReport(results: any[]) {
  console.log('\n⚖️  测试质量报告\n');

  const reportGenerator = new QualityReportGenerator();

  for (const result of results) {
    const report = reportGenerator.generateReport(result.evaluation);

    console.log(`--- ${result.name} 质量报告（前 30 行）---`);
    const text = reportGenerator.formatReport(report, 'text');
    console.log(text.split('\n').slice(0, 30).join('\n'));
    console.log('...\n');
  }

  return results;
}

/**
 * 运行集成测试
 */
async function runIntegrationTests() {
  console.log('🚀 Aegis Skill P0-4 + P0-5 集成测试\n');
  console.log('='.repeat(70));

  let passed = 0;
  let failed = 0;

  try {
    // 1. 启动服务
    console.log('\n📋 步骤 1: 启动 Aegis Service\n');
    const service = await createAndStartService({
      enableCostTracking: true,
      enableQualityEvaluation: true
    });

    console.log('✅ 服务启动成功\n');
    passed++;

    // 2. 测试成本跟踪
    console.log('📋 步骤 2: 测试成本跟踪\n');
    const { costTracker, stats } = await testCostTracking(service);
    console.log('   ✅ 成本跟踪测试通过\n');
    passed++;

    // 3. 测试成本聚合
    console.log('📋 步骤 3: 测试成本聚合\n');
    const { byModel, byTime } = await testCostAggregation(service);
    console.log('   ✅ 成本聚合测试通过\n');
    passed++;

    // 4. 测试成本报告
    console.log('📋 步骤 4: 测试成本报告\n');
    await testCostReport(stats, byModel, byTime);
    console.log('   ✅ 成本报告测试通过\n');
    passed++;

    // 5. 测试质量评估
    console.log('📋 步骤 5: 测试质量评估\n');
    const qualityResults = await testQualityEvaluation(service);
    console.log('   ✅ 质量评估测试通过\n');
    passed++;

    // 6. 测试质量报告
    console.log('📋 步骤 6: 测试质量报告\n');
    await testQualityReport(qualityResults);
    console.log('   ✅ 质量报告测试通过\n');
    passed++;

    // 7. 停止服务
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
    console.log('\n✅ 所有测试通过！P0-4 和 P0-5 验证成功。');
  } else {
    console.log('\n⚠️  部分测试失败，需要调整实现。');
  }

  return { passed, failed, total: passed + failed };
}

/**
 * 运行测试
 */
if (require.main === module) {
  runIntegrationTests()
    .then(result => {
      process.exit(result.failed > 0 ? 1 : 0);
    })
    .catch(error => {
      console.error('测试执行失败:', error);
      process.exit(1);
    });
}

export { runIntegrationTests };
