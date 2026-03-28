/**
 * Aegis Skill - 并发测试（Crit 条件 1）
 *
 * 作者: Code 💻 + 雅典娜 📊
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 目的: 验证 Aegis Service 在高并发场景下的稳定性
 * 验收标准: 100 并发通过
 */

import { AegisService, createAndStartService } from './aegis-service';

/**
 * 并发测试配置
 */
interface ConcurrencyTestConfig {
  /** 测试名称（可选） */
  name?: string;

  /** 并发数 */
  concurrency: number;

  /** 每个请求数据 */
  requestsPerConnection: number;

  /** 超时时间（毫秒） */
  timeout: number;
}

/**
 * 并发测试结果
 */
interface ConcurrencyTestResult {
  success: boolean;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageLatency: number;
  minLatency: number;
  maxLatency: number;
  p95Latency: number;
  p99Latency: number;
  requestsPerSecond: number;
  errors: Array<{
    request: number;
    error: string;
  }>;
}

/**
 * 模拟任务生成器
 */
function generateTask(taskId: number) {
  const taskTypes = [
    {
      description: `任务 ${taskId}: 简单问答`,
      complexity: 'low' as const
    },
    {
      description: `任务 ${taskId}: 代码生成`,
      requiresCode: true
    },
    {
      description: `任务 ${taskId}: 复杂推理`,
      requiresReasoning: true,
      complexity: 'high' as const
    },
    {
      description: `任务 ${taskId}: 快速响应`,
      priority: 'speed' as const
    }
  ];

  return taskTypes[taskId % taskTypes.length];
}

/**
 * 执行单个请求
 */
async function executeRequest(
  service: AegisService,
  requestId: number
): Promise<{ success: boolean; latency: number; error?: string }> {
  const startTime = Date.now();

  try {
    const task = generateTask(requestId);
    const recommendation = await service.recommend(task);

    const latency = Date.now() - startTime;

    // 验证推荐结果
    if (!recommendation || !recommendation.model) {
      return {
        success: false,
        latency,
        error: '推荐结果为空'
      };
    }

    return { success: true, latency };
  } catch (error) {
    const latency = Date.now() - startTime;
    return {
      success: false,
      latency,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * 并发测试执行器
 */
async function runConcurrencyTest(
  config: ConcurrencyTestConfig
): Promise<ConcurrencyTestResult> {
  console.log('\n🔥 并发测试启动');
  console.log('='.repeat(70));
  console.log(`配置:`);
  console.log(`  并发数: ${config.concurrency}`);
  console.log(`  每连接请求数: ${config.requestsPerConnection}`);
  console.log(`  总请求数: ${config.concurrency * config.requestsPerConnection}`);
  console.log(`  超时: ${config.timeout}ms`);
  console.log('');

  let service: AegisService | null = null;
  const latencies: number[] = [];
  const errors: ConcurrencyTestResult['errors'] = [];

  try {
    // 1. 启动服务
    console.log('📋 步骤 1: 启动服务');
    const startInit = Date.now();
    service = await createAndStartService({
      enableCostTracking: false, // 并发测试时禁用以减少开销
      enableQualityEvaluation: false
    });
    const initTime = Date.now() - startInit;
    console.log(`✅ 服务启动成功 (${initTime}ms)\n`);

    // 2. 执行并发测试
    console.log(`📋 步骤 2: 执行 ${config.concurrency} 并发请求\n`);
    const testStart = Date.now();

    // 创建所有请求 Promise
    const requests: Promise<{ success: boolean; latency: number; error?: string }>[] = [];

    for (let i = 0; i < config.concurrency; i++) {
      for (let j = 0; j < config.requestsPerConnection; j++) {
        const requestId = i * config.requestsPerConnection + j;
        requests.push(executeRequest(service!, requestId));
      }
    }

    // 等待所有请求完成（带超时）
    const results = await Promise.race([
      Promise.all(requests),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('测试超时')), config.timeout)
      )
    ]);

    const testTime = Date.now() - testStart;

    // 3. 收集结果
    console.log('📋 步骤 3: 收集测试结果\n');

    let successful = 0;
    let failed = 0;

    results.forEach((result, index) => {
      if (result.success) {
        successful++;
        latencies.push(result.latency);
      } else {
        failed++;
        errors.push({
          request: index + 1,
          error: result.error || '未知错误'
        });
      }
    });

    // 4. 计算统计数据
    latencies.sort((a, b) => a - b);

    const avgLatency = latencies.reduce((sum, val) => sum + val, 0) / latencies.length;
    const minLatency = latencies[0] || 0;
    const maxLatency = latencies[latencies.length - 1] || 0;
    const p95Index = Math.floor(latencies.length * 0.95);
    const p99Index = Math.floor(latencies.length * 0.99);
    const p95Latency = latencies[p95Index] || 0;
    const p99Latency = latencies[p99Index] || 0;
    const rps = (results.length / testTime) * 1000;

    // 5. 显示结果
    console.log('--- 测试结果 ---');
    console.log(`总请求数: ${results.length}`);
    console.log(`成功: ${successful} (${(successful / results.length * 100).toFixed(1)}%)`);
    console.log(`失败: ${failed} (${(failed / results.length * 100).toFixed(1)}%)`);
    console.log(`测试时间: ${testTime}ms`);
    console.log(`\n延迟统计:`);
    console.log(`  平均: ${avgLatency.toFixed(2)}ms`);
    console.log(`  最小: ${minLatency}ms`);
    console.log(`  最大: ${maxLatency}ms`);
    console.log(`  P95: ${p95Latency}ms`);
    console.log(`  P99: ${p99Latency}ms`);
    console.log(`\n吞吐量: ${rps.toFixed(2)} req/s`);
    console.log('');

    // 6. 验收标准检查
    const successRate = (successful / results.length) * 100;
    const passCriteria = successRate >= 99; // 99% 成功率

    if (passCriteria) {
      console.log('✅ 通过: 并发测试通过（成功率 ≥99%）');
    } else {
      console.log(`❌ 失败: 并发测试失败（成功率 ${successRate.toFixed(1)}% < 99%）`);
    }

    // 7. 显示错误详情（如果有）
    if (errors.length > 0 && errors.length <= 10) {
      console.log('\n错误详情:');
      errors.forEach(err => {
        console.log(`  请求 #${err.request}: ${err.error}`);
      });
    } else if (errors.length > 10) {
      console.log(`\n错误详情: 前10个错误`);
      errors.slice(0, 10).forEach(err => {
        console.log(`  请求 #${err.request}: ${err.error}`);
      });
      console.log(`  ... 还有 ${errors.length - 10} 个错误`);
    }

    console.log('\n' + '='.repeat(70));

    // 8. 停止服务
    if (service) {
      await service.stop();
    }

    return {
      success: passCriteria,
      totalRequests: results.length,
      successfulRequests: successful,
      failedRequests: failed,
      averageLatency: avgLatency,
      minLatency,
      maxLatency,
      p95Latency,
      p99Latency,
      requestsPerSecond: rps,
      errors
    };

  } catch (error) {
    console.error('\n❌ 测试执行失败:', error);

    // 清理服务
    if (service) {
      try {
        await service.stop();
      } catch (stopError) {
        console.error('停止服务失败:', stopError);
      }
    }

    return {
      success: false,
      totalRequests: config.concurrency * config.requestsPerConnection,
      successfulRequests: 0,
      failedRequests: config.concurrency * config.requestsPerConnection,
      averageLatency: 0,
      minLatency: 0,
      maxLatency: 0,
      p95Latency: 0,
      p99Latency: 0,
      requestsPerSecond: 0,
      errors: [{
        request: 0,
        error: error instanceof Error ? error.message : String(error)
      }]
    };
  }
}

/**
 * 运行并发测试套件
 */
async function runConcurrencyTestSuite() {
  console.log('\n🚀 Aegis Service 并发测试套件');
  console.log('作者: Code 💻 + 雅典娜 📊');
  console.log('目的: Crit 条件 1 - 验证 100 并发稳定性\n');

  let passed = 0;
  let failed = 0;

  const testConfigs: ConcurrencyTestConfig[] = [
    {
      name: '测试 1: 低并发（10）',
      concurrency: 10,
      requestsPerConnection: 1,
      timeout: 5000
    },
    {
      name: '测试 2: 中并发（50）',
      concurrency: 50,
      requestsPerConnection: 1,
      timeout: 10000
    },
    {
      name: '测试 3: 高并发（100）- Crit 验收标准',
      concurrency: 100,
      requestsPerConnection: 1,
      timeout: 15000
    }
  ];

  for (const config of testConfigs) {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`\n📋 ${config.name}\n`);

    const result = await runConcurrencyTest({
      concurrency: config.concurrency,
      requestsPerConnection: config.requestsPerConnection,
      timeout: config.timeout
    });

    if (result.success) {
      passed++;
    } else {
      failed++;
    }
  }

  // 总结
  console.log(`\n${'='.repeat(70)}`);
  console.log(`\n📊 并发测试套件总结:`);
  console.log(`   通过: ${passed}/${passed + failed}`);
  console.log(`   失败: ${failed}/${passed + failed}`);

  if (failed === 0) {
    console.log('\n✅ 所有并发测试通过！');
    console.log('✅ Crit 条件 1 满足：100 并发通过');
  } else {
    console.log('\n⚠️ 部分测试失败');
  }

  return { passed, failed, total: passed + failed };
}

/**
 * 运行测试
 */
if (require.main === module) {
  runConcurrencyTestSuite()
    .then(result => {
      process.exit(result.failed > 0 ? 1 : 0);
    })
    .catch(error => {
      console.error('测试套件执行失败:', error);
      process.exit(1);
    });
}

export { runConcurrencyTestSuite, runConcurrencyTest, ConcurrencyTestConfig, ConcurrencyTestResult };
