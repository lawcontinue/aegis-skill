/**
 * Aegis Skill - P0-3 集成测试
 *
 * 作者: Code 💻（程序员）
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 目的: 测试 Aegis Service 核心功能
 */

import { AegisService, createAndStartService } from './aegis-service';

/**
 * 测试场景
 */
interface TestScenario {
  name: string;
  description: string;
  task: {
    description: string;
    complexity?: 'low' | 'medium' | 'high';
    requiresCode?: boolean;
    requiresLongContext?: boolean;
    requiresReasoning?: boolean;
    priority?: 'speed' | 'balanced' | 'quality';
  };
}

/**
 * 测试场景列表
 */
const TEST_SCENARIOS: TestScenario[] = [
  {
    name: '场景1: 长文档任务',
    description: '测试长上下文推荐',
    task: {
      description: '帮我分析这份法律合同，大概有 50 页',
      requiresLongContext: true
    }
  },
  {
    name: '场景2: 代码生成',
    description: '测试代码生成推荐',
    task: {
      description: '用 Python 实现一个二叉搜索树',
      requiresCode: true
    }
  },
  {
    name: '场景3: 复杂推理',
    description: '测试复杂推理推荐',
    task: {
      description: '分析并设计一个高并发的电商系统架构',
      requiresReasoning: true,
      complexity: 'high'
    }
  },
  {
    name: '场景4: 快速响应',
    description: '测试速度优先',
    task: {
      description: '法国的首都是哪里',
      priority: 'speed'
    }
  },
  {
    name: '场景5: 平衡模式',
    description: '测试平衡模式',
    task: {
      description: '什么是人工智能',
      priority: 'balanced'
    }
  }
];

/**
 * 运行集成测试
 */
async function runIntegrationTests() {
  console.log('🚀 Aegis Service 集成测试\n');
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

    // 2. 验证服务状态
    console.log('📋 步骤 2: 验证服务状态\n');
    const info = service.getInfo();

    console.log('服务信息:');
    console.log(`  状态: ${info.status}`);
    console.log(`  版本: ${info.version}`);
    console.log(`  功能:`);
    console.log(`    - 成本统计: ${info.features.costTracking ? '✅' : '❌'}`);
    console.log(`    - 质量评估: ${info.features.qualityEvaluation ? '✅' : '❌'}`);
    console.log('');

    if (info.status !== 'running') {
      throw new Error(`服务状态异常: ${info.status}`);
    }

    passed++;

    // 3. 测试推荐功能
    console.log('📋 步骤 3: 测试推荐功能\n');

    for (const scenario of TEST_SCENARIOS) {
      console.log(`\n${'='.repeat(70)}`);
      console.log(`\n📋 ${scenario.name}`);
      console.log(`   ${scenario.description}`);
      console.log(`   任务: ${scenario.task.description.substring(0, 50)}...`);
      console.log('');

      try {
        const start = Date.now();

        // 请求推荐
        const recommendation = await service.recommend(scenario.task) as any;

        const latency = Date.now() - start;

        // 显示推荐结果
        console.log('--- 推荐结果 ---');
        console.log(`模型: ${recommendation.modelDisplayName}`);
        console.log(`理由: ${recommendation.reason}`);
        console.log(`成本: $${recommendation.estimatedCost.toFixed(6)}`);
        console.log(`延迟: ${recommendation.estimatedLatency}ms`);
        console.log(`置信度: ${(recommendation.confidence * 100).toFixed(0)}%`);
        console.log(`响应时间: ${latency}ms`);

        if (recommendation.alternatives) {
          console.log(`\n替代方案 (${recommendation.alternatives.length}个):`);
          recommendation.alternatives.forEach((alt: any, index: number) => {
            console.log(`  ${index + 1}. ${alt.modelDisplayName} - $${alt.estimatedCost.toFixed(6)}`);
          });
        }

        console.log('--- 推荐结束 ---\n');

        // 验证推荐质量
        if (!recommendation.model || !recommendation.reason) {
          throw new Error('推荐结果不完整');
        }

        if (latency > 500) {
          throw new Error(`响应时间过长: ${latency}ms`);
        }

        console.log(`   ✅ 通过: 推荐 ${recommendation.modelDisplayName}`);
        passed++;
      } catch (error) {
        console.log(`\n   ❌ 失败: ${error}`);
        failed++;
      }
    }

    // 4. 测试健康检查
    console.log(`\n${'='.repeat(70)}`);
    console.log('\n📋 步骤 4: 测试健康检查\n');

    const healthCheck = service as any;
    const healthChecker = healthCheck.healthChecker;

    if (healthChecker) {
      const health = await healthChecker.check({
        recommendationEngine: { initialized: true },
        costTracker: service.getCostTracker(),
        qualityEvaluator: service.getQualityEvaluator()
      });

      console.log('健康检查结果:');
      console.log(`  状态: ${health.status}`);
      console.log(`  组件:`);
      console.log(`    - 推荐引擎: ${health.components.recommendationEngine?.status}`);
      console.log(`    - 成本统计: ${health.components.costTracker?.status}`);
      console.log(`    - 质量评估: ${health.components.qualityEvaluator?.status}`);
      console.log('');

      if (health.status === 'down') {
        throw new Error('健康检查失败');
      }

      console.log('   ✅ 通过: 健康检查正常');
      passed++;
    }

    // 5. 停止服务
    console.log(`\n${'='.repeat(70)}`);
    console.log('\n📋 步骤 5: 停止服务\n');

    await service.stop();

    console.log('   ✅ 通过: 服务正常停止');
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
    console.log('\n✅ 所有测试通过！P0-3 Aegis Service 核心实现验证成功。');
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
