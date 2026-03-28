/**
 * Aegis OpenClaw 集成示例
 *
 * 演示如何将 Aegis 集成到 OpenClaw Gateway
 */

import {
  OpenClawIntegration,
  createOpenClawIntegration,
} from '../src/openclaw-integration';

/**
 * 示例 1: 基础使用
 */
async function example1_BasicUsage() {
  console.log('\n📖 示例 1: 基础使用\n');

  // 创建并启动集成
  const integration = await createOpenClawIntegration();

  // 获取模型建议
  const suggestion = await integration.getModelSuggestion({
    task: '帮我分析这份法律合同，大概有50页',
  });

  if (suggestion) {
    console.log(`💡 推荐模型: ${suggestion.displayName}`);
    console.log(`📊 提供商: ${suggestion.provider}`);
    console.log(`💰 成本: $${suggestion.cost.toFixed(6)}`);
    console.log(`⚡ 延迟: ${suggestion.latency}ms`);
    console.log(`📈 置信度: ${(suggestion.confidence * 100).toFixed(0)}%`);
    console.log(`🎯 建议: ${suggestion.action}`);
  }

  // 停止集成
  await integration.stop();
}

/**
 * 示例 2: 带用户偏好
 */
async function example2_WithPreferences() {
  console.log('\n📖 示例 2: 带用户偏好\n');

  const integration = await createOpenClawIntegration();

  const suggestion = await integration.getModelSuggestion({
    task: '用Python实现一个二叉搜索树',
    preferences: {
      priority: 'speed', // 优先速度
      maxCost: 0.001, // 最大成本 $0.001
    },
  });

  if (suggestion) {
    console.log(`💡 推荐模型: ${suggestion.displayName}`);
    console.log(`💰 成本: $${suggestion.cost.toFixed(6)}`);
    console.log(`⚡ 延迟: ${suggestion.latency}ms`);
    console.log(`🎯 建议: ${suggestion.action}`);
  }

  await integration.stop();
}

/**
 * 示例 3: 成本跟踪
 */
async function example3_CostTracking() {
  console.log('\n📖 示例 3: 成本跟踪\n');

  const integration = await createOpenClawIntegration({
    trackCosts: true,
  });

  // 模拟 API 调用
  await integration.recordApiCall({
    model: 'kimi-k2.5',
    provider: 'moonshot',
    inputTokens: 1000,
    outputTokens: 500,
    cost: 0.002,
    latency: 200,
  });

  await integration.recordApiCall({
    model: 'deepseek-coder',
    provider: 'deepseek',
    inputTokens: 500,
    outputTokens: 1000,
    cost: 0.0005,
    latency: 150,
  });

  // 生成成本报告
  const report = await integration.getCostReport();
  if (report) {
    console.log('\n💰 成本报告:');
    console.log(report);
  }

  await integration.stop();
}

/**
 * 示例 4: 质量评估
 */
async function example4_QualityEvaluation() {
  console.log('\n📖 示例 4: 质量评估\n');

  const integration = await createOpenClawIntegration({
    evaluateQuality: true,
  });

  // 评估响应质量
  const evaluation = await integration.evaluateQuality({
    task: '解释什么是量子计算',
    response: '量子计算是一种利用量子力学原理进行计算的先进技术。它使用量子比特（qubits）代替传统比特，可以同时处于0和1的叠加态，实现并行计算。量子计算在密码学、药物研发、优化问题等领域有巨大潜力。',
    model: 'kimi-k2.5',
  });

  if (evaluation) {
    console.log(`📊 质量评分: ${evaluation.score}/100`);
    console.log(`📝 等级: ${evaluation.grade}`);
    console.log(`💡 详情: ${evaluation.details}`);
  }

  await integration.stop();
}

/**
 * 示例 5: 健康检查
 */
async function example5_HealthCheck() {
  console.log('\n📖 示例 5: 健康检查\n');

  const integration = await createOpenClawIntegration();

  const health = integration.healthCheck();
  console.log('🏥 健康状态:');
  console.log(`  集成状态: ${health.status}`);
  console.log(`  服务状态: ${health.serviceStatus}`);
  console.log('  功能特性:');
  console.log(`    - 模型建议: ${health.features.modelSuggestion ? '✅' : '❌'}`);
  console.log(`    - 成本跟踪: ${health.features.costTracking ? '✅' : '❌'}`);
  console.log(`    - 质量评估: ${health.features.qualityEvaluation ? '✅' : '❌'}`);

  await integration.stop();
}

/**
 * 主函数
 */
async function main() {
  console.log('🚀 Aegis OpenClaw 集成示例\n');
  console.log('=' .repeat(70));

  try {
    await example1_BasicUsage();
    await example2_WithPreferences();
    await example3_CostTracking();
    await example4_QualityEvaluation();
    await example5_HealthCheck();

    console.log('\n' + '='.repeat(70));
    console.log('✅ 所有示例运行完成！');
  } catch (error) {
    console.error('❌ 示例运行失败:', error);
    process.exit(1);
  }
}

// 运行示例
if (require.main === module) {
  main().catch(console.error);
}

export {
  example1_BasicUsage,
  example2_WithPreferences,
  example3_CostTracking,
  example4_QualityEvaluation,
  example5_HealthCheck,
};
