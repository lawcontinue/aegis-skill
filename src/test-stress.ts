/**
 * Aegis Skill - 压力测试（Crit 条件 3）
 *
 * 作者: 雅典娜 📊 + Code 💻
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 目的: 验证 Aegis Service 在高负载下的稳定性
 * 验收标准: 1000 req/s 稳定
 */

import { AegisService, createAndStartService } from './aegis-service';

/**
 * 压力测试配置
 */
interface StressTestConfig {
  /** 测试名称（可选） */
  name?: string;

  /** 目标吞吐量（请求/秒） */
  targetRPS: number;

  /** 测试持续时间（秒） */
  duration: number;

  /** 超时时间（毫秒） */
  timeout: number;
}

/**
 * 压力测试结果
 */
interface StressTestResult {
  success: boolean;
  targetRPS: number;
  actualRPS: number;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  successRate: number;
  averageLatency: number;
  minLatency: number;
  maxLatency: number;
  p50Latency: number;
  p95Latency: number;
  p99Latency: number;
  p999Latency: number;
  memoryUsage: {
    start: number;
    end: number;
    delta: number;
  };
  cpuUsage?: {
    start: number;
    end: number;
    delta: number;
  };
}

/**
 * 模拟任务生成器
 */
function generateTask(requestId: number) {
  const taskTypes = [
    { description: `简单问答 ${requestId}` },
    { description: `代码生成 ${requestId}`, requiresCode: true },
    { description: `复杂推理 ${requestId}`, requiresReasoning: true },
    { description: `快速响应 ${requestId}`, priority: 'speed' as const }
  ];

  return taskTypes[requestId % taskTypes.length];
}

/**
 * 执行压力测试
 */
async function runStressTest(
  config: StressTestConfig
): Promise<StressTestResult> {
  console.log('\n🔥 压力测试启动');
  console.log('='.repeat(70));
  console.log(`配置:`);
  console.log(`  目标吞吐量: ${config.targetRPS} req/s`);
  console.log(`  测试持续时间: ${config.duration} 秒`);
  console.log(`  预计总请求数: ${config.targetRPS * config.duration}`);
  console.log(`  超时: ${config.timeout}ms`);
  console.log('');

  let service: AegisService | null = null;
  const latencies: number[] = [];
  const errors: Array<{ requestId: number; error: string }> = [];
  const results: Array<{ success: boolean; latency: number }> = [];

  try {
    // 1. 启动服务
    console.log('📋 步骤 1: 启动服务');
    const startInit = Date.now();
    const memStart = process.memoryUsage().heapUsed / 1024 / 1024;

    service = await createAndStartService({
      enableCostTracking: false,
      enableQualityEvaluation: false
    });

    const initTime = Date.now() - startInit;
    console.log(`✅ 服务启动成功 (${initTime}ms)\n`);

    // 2. 执行压力测试
    console.log(`📋 步骤 2: 执行压力测试 (${config.duration}秒)\n`);

    const testStart = Date.now();
    const endTime = testStart + config.duration * 1000;
    let requestCount = 0;
    let successCount = 0;
    let failCount = 0;

    // 使用批处理模式：每批发送一批请求
    const batchSize = Math.ceil(config.targetRPS / 10); // 每秒10批
    const batchInterval = 100; // 100毫秒一批

    while (Date.now() < endTime) {
      const batchStart = Date.now();

      // 创建一批请求
      const batchPromises: Promise<void>[] = [];

      for (let i = 0; i < batchSize; i++) {
        if (Date.now() >= endTime) break;

        const requestId = requestCount++;
        const promise = (async () => {
          const startTime = Date.now();
          try {
            const task = generateTask(requestId);
            await service!.recommend(task);
            const latency = Date.now() - startTime;

            results.push({ success: true, latency });
            latencies.push(latency);
            successCount++;
          } catch (error) {
            const latency = Date.now() - startTime;
            results.push({ success: false, latency });
            latencies.push(latency);
            errors.push({
              requestId,
              error: error instanceof Error ? error.message : String(error)
            });
            failCount++;
          }
        })();

        batchPromises.push(promise);
      }

      // 等待当前批次完成
      await Promise.all(batchPromises);

      // 计算本批次的耗时，如果快于batchInterval则等待
      const batchTime = Date.now() - batchStart;
      if (batchTime < batchInterval) {
        await new Promise(resolve => setTimeout(resolve, batchInterval - batchTime));
      }

      // 进度显示
      const elapsed = (Date.now() - testStart) / 1000;
      const currentRPS = requestCount / elapsed;
      console.log(`  进度: ${elapsed.toFixed(1)}s/${config.duration}s | ` +
                  `请求数: ${requestCount} | ` +
                  `成功率: ${(successCount / requestCount * 100).toFixed(1)}% | ` +
                  `当前RPS: ${currentRPS.toFixed(0)} | ` +
                  `延迟: ${latencies.length > 0 ? latencies[latencies.length - 1].toFixed(2) : 'N/A'}ms`);
    }

    const testTime = Date.now() - testStart;
    const memEnd = process.memoryUsage().heapUsed / 1024 / 1024;

    console.log('');

    // 3. 计算统计数据
    latencies.sort((a, b) => a - b);

    const avgLatency = latencies.reduce((sum, val) => sum + val, 0) / latencies.length;
    const minLatency = latencies[0] || 0;
    const maxLatency = latencies[latencies.length - 1] || 0;

    // 计算百分位数
    const p50Index = Math.floor(latencies.length * 0.50);
    const p95Index = Math.floor(latencies.length * 0.95);
    const p99Index = Math.floor(latencies.length * 0.99);
    const p999Index = Math.floor(latencies.length * 0.999);

    const p50Latency = latencies[p50Index] || 0;
    const p95Latency = latencies[p95Index] || 0;
    const p99Latency = latencies[p99Index] || 0;
    const p999Latency = latencies[p999Index] || 0;

    const actualRPS = (requestCount / testTime) * 1000;
    const successRate = (successCount / requestCount) * 100;

    // 4. 显示结果
    console.log('--- 测试结果 ---');
    console.log(`总请求数: ${requestCount}`);
    console.log(`成功: ${successCount} (${successRate.toFixed(1)}%)`);
    console.log(`失败: ${failCount} (${(100 - successRate).toFixed(1)}%)`);
    console.log(`测试时间: ${(testTime / 1000).toFixed(1)}s`);
    console.log(`\n吞吐量:`);
    console.log(`  目标RPS: ${config.targetRPS}`);
    console.log(`  实际RPS: ${actualRPS.toFixed(1)}`);
    console.log(`  达成率: ${(actualRPS / config.targetRPS * 100).toFixed(1)}%`);
    console.log(`\n延迟统计:`);
    console.log(`  平均: ${avgLatency.toFixed(2)}ms`);
    console.log(`  最小: ${minLatency}ms`);
    console.log(`  最大: ${maxLatency}ms`);
    console.log(`  P50: ${p50Latency}ms`);
    console.log(`  P95: ${p95Latency}ms`);
    console.log(`  P99: ${p99Latency}ms`);
    console.log(`  P99.9: ${p999Latency}ms`);
    console.log(`\n内存使用:`);
    console.log(`  开始: ${memStart.toFixed(1)} MB`);
    console.log(`  结束: ${memEnd.toFixed(1)} MB`);
    console.log(`  增长: ${(memEnd - memStart).toFixed(1)} MB (${((memEnd - memStart) / memStart * 100).toFixed(1)}%)`);
    console.log('');

    // 5. 验收标准检查
    const passCriteria = successRate >= 99 && actualRPS >= config.targetRPS * 0.9;

    if (passCriteria) {
      console.log('✅ 通过: 压力测试通过（成功率 ≥99%，RPS ≥90%目标）');
    } else {
      console.log(`❌ 失败: 压力测试失败`);
      if (successRate < 99) {
        console.log(`   原因: 成功率 ${successRate.toFixed(1)}% < 99%`);
      }
      if (actualRPS < config.targetRPS * 0.9) {
        console.log(`   原因: RPS ${actualRPS.toFixed(1)} < ${config.targetRPS * 0.9} (90%目标)`);
      }
    }

    console.log('\n' + '='.repeat(70));

    // 6. 停止服务
    if (service) {
      await service.stop();
    }

    return {
      success: passCriteria,
      targetRPS: config.targetRPS,
      actualRPS,
      totalRequests: requestCount,
      successfulRequests: successCount,
      failedRequests: failCount,
      successRate,
      averageLatency: avgLatency,
      minLatency,
      maxLatency,
      p50Latency,
      p95Latency,
      p99Latency,
      p999Latency,
      memoryUsage: {
        start: memStart,
        end: memEnd,
        delta: memEnd - memStart
      }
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
      targetRPS: config.targetRPS,
      actualRPS: 0,
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      successRate: 0,
      averageLatency: 0,
      minLatency: 0,
      maxLatency: 0,
      p50Latency: 0,
      p95Latency: 0,
      p99Latency: 0,
      p999Latency: 0,
      memoryUsage: {
        start: 0,
        end: 0,
        delta: 0
      }
    };
  }
}

/**
 * 运行压力测试套件
 */
async function runStressTestSuite() {
  console.log('\n🔥 Aegis Service 压力测试套件');
  console.log('作者: 雅典娜 📊 + Code 💻');
  console.log('目的: Crit 条件 3 - 验证 1000 req/s 稳定性\n');

  const testConfigs: StressTestConfig[] = [
    {
      name: '测试 1: 低负载（100 RPS）',
      targetRPS: 100,
      duration: 5,
      timeout: 10000
    },
    {
      name: '测试 2: 中负载（500 RPS）',
      targetRPS: 500,
      duration: 5,
      timeout: 15000
    },
    {
      name: '测试 3: 高负载（1000 RPS）- Crit 验收标准',
      targetRPS: 1000,
      duration: 10,
      timeout: 30000
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const config of testConfigs) {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`\n📋 ${config.name}\n`);

    const result = await runStressTest({
      targetRPS: config.targetRPS,
      duration: config.duration,
      timeout: config.timeout
    });

    if (result.success) {
      passed++;
    } else {
      failed++;
    }

    // 在测试之间稍作休息
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  // 总结
  console.log(`\n${'='.repeat(70)}`);
  console.log(`\n📊 压力测试套件总结:`);
  console.log(`   通过: ${passed}/${passed + failed}`);
  console.log(`   失败: ${failed}/${passed + failed}`);

  if (failed === 0) {
    console.log('\n✅ 所有压力测试通过！');
    console.log('✅ Crit 条件 3 满足：1000 req/s 稳定');
  } else {
    console.log('\n⚠️ 部分测试失败');
  }

  return { passed, failed, total: passed + failed };
}

/**
 * 运行测试
 */
if (require.main === module) {
  runStressTestSuite()
    .then(result => {
      process.exit(result.failed > 0 ? 1 : 0);
    })
    .catch(error => {
      console.error('测试套件执行失败:', error);
      process.exit(1);
    });
}

export { runStressTestSuite, runStressTest, StressTestConfig, StressTestResult };
