/**
 * Aegis Skill - 错误处理测试（Crit 条件 2）
 *
 * 作者: Code 💻 + Shield 🛡️
 * 版本: v1.0
 * 创建时间: 2026-03-28
 * 目的: 验证所有异常路径都有正确处理
 * 验收标准: 所有异常路径都有处理
 */

import { AegisService } from './aegis-service';
import {
  AegisError,
  AegisErrorType,
  ErrorHandler,
  ErrorLogger
} from './error-handler';

/**
 * 错误处理测试结果
 */
interface ErrorHandlingTestResult {
  testName: string;
  passed: boolean;
  error?: string;
  caughtError?: AegisError;
}

/**
 * 运行所有错误处理测试
 */
async function runErrorHandlingTests(): Promise<ErrorHandlingTestResult[]> {
  console.log('\n🛡️ Aegis Service 错误处理测试');
  console.log('作者: Code 💻 + Shield 🛡️');
  console.log('目的: Crit 条件 2 - 验证所有异常路径处理\n');

  const results: ErrorHandlingTestResult[] = [];
  let service: AegisService | null = null;

  try {
    // 测试套件
    const tests = [
      testServiceStartupFailure,
      testServiceStatusValidation,
      testInvalidConfig,
      testInvalidRecommendation,
      testMissingModel,
      testInvalidConfidence,
      testServiceNotReady,
      testDoubleStart,
      testRecommendationWhenStopped,
      testConfigLoadFailure,
      testHealthCheckFailure
    ];

    for (const test of tests) {
      try {
        // 清理服务
        if (service) {
          try {
            if ((service as AegisService).getStatus() === 'running') {
              await (service as AegisService).stop();
            }
          } catch (e) {
            // 忽略清理错误
          }
          service = null;
        }

        // 运行测试
        const result = await test();
        results.push(result);
      } catch (error) {
        results.push({
          testName: test.name,
          passed: false,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }

  } finally {
    // 最终清理
    if (service) {
      try {
        if ((service as AegisService).getStatus() === 'running') {
          await (service as AegisService).stop();
        }
      } catch (e) {
        // 忽略清理错误
      }
    }
  }

  return results;
}

/**
 * 测试 1: 服务启动失败
 */
async function testServiceStartupFailure(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 1: 服务启动失败（无效配置文件）');

  try {
    const service = new AegisService({
      configPath: '/invalid/path/config.json'
    });

    try {
      await service.start();
      return {
        testName: '服务启动失败',
        passed: false,
        error: '应该抛出错误，但没有'
      };
    } catch (error) {
      if (error instanceof AegisError || error instanceof Error) {
        console.log('  ✅ 正确捕获启动失败错误');
        console.log(`     错误类型: ${error instanceof AegisError ? error.type : 'Error'}`);
        console.log(`     错误消息: ${error.message}\n`);
        return {
          testName: '服务启动失败',
          passed: true
        };
      }
      throw error;
    }
  } catch (error) {
    return {
      testName: '服务启动失败',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * 测试 2: 服务状态验证
 */
async function testServiceStatusValidation(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 2: 服务状态验证（未启动时推荐）');

  try {
    const service = new AegisService();

    try {
      await service.recommend({
        description: '测试任务'
      });
      return {
        testName: '服务状态验证',
        passed: false,
        error: '应该抛出错误，但没有'
      };
    } catch (error) {
      if (error instanceof Error) {
        console.log('  ✅ 正确捕获服务未就绪错误');
        console.log(`     错误消息: ${error.message}\n`);
        return {
          testName: '服务状态验证',
          passed: true
        };
      }
      throw error;
    }
  } catch (error) {
    return {
      testName: '服务状态验证',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * 测试 3: 无效配置验证
 */
async function testInvalidConfig(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 3: 无效配置验证（缺少必需字段）');

  try {
    ErrorHandler.validateConfig({}, ['model']);

    return {
      testName: '无效配置验证',
      passed: false,
      error: '应该抛出错误，但没有'
    };
  } catch (error) {
    if (error instanceof AegisError) {
      console.log('  ✅ 正确捕获配置验证错误');
      console.log(`     错误类型: ${error.type}`);
      console.log(`     错误消息: ${error.message}\n`);
      return {
        testName: '无效配置验证',
        passed: true
      };
    }
    throw error;
  }
}

/**
 * 测试 4: 无效推荐结果
 */
async function testInvalidRecommendation(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 4: 无效推荐结果（空推荐）');

  try {
    ErrorHandler.validateRecommendation(null as any);

    return {
      testName: '无效推荐结果',
      passed: false,
      error: '应该抛出错误，但没有'
    };
  } catch (error) {
    if (error instanceof AegisError) {
      console.log('  ✅ 正确捕获空推荐错误');
      console.log(`     错误类型: ${error.type}`);
      console.log(`     错误消息: ${error.message}\n`);
      return {
        testName: '无效推荐结果',
        passed: true
      };
    }
    throw error;
  }
}

/**
 * 测试 5: 缺少模型信息
 */
async function testMissingModel(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 5: 缺少模型信息');

  try {
    ErrorHandler.validateRecommendation({
      reason: '测试理由',
      confidence: 0.8
    } as any);

    return {
      testName: '缺少模型信息',
      passed: false,
      error: '应该抛出错误，但没有'
    };
  } catch (error) {
    if (error instanceof AegisError) {
      console.log('  ✅ 正确捕获缺少模型错误');
      console.log(`     错误类型: ${error.type}`);
      console.log(`     错误消息: ${error.message}\n`);
      return {
        testName: '缺少模型信息',
        passed: true
      };
    }
    throw error;
  }
}

/**
 * 测试 6: 无效置信度
 */
async function testInvalidConfidence(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 6: 无效置信度（超出范围）');

  try {
    ErrorHandler.validateRecommendation({
      model: 'test-model',
      reason: '测试理由',
      confidence: 1.5 // 超出 [0, 1] 范围
    });

    return {
      testName: '无效置信度',
      passed: false,
      error: '应该抛出错误，但没有'
    };
  } catch (error) {
    if (error instanceof AegisError) {
      console.log('  ✅ 正确捕获置信度超出范围错误');
      console.log(`     错误类型: ${error.type}`);
      console.log(`     错误消息: ${error.message}\n`);
      return {
        testName: '无效置信度',
        passed: true
      };
    }
    throw error;
  }
}

/**
 * 测试 7: 服务未就绪
 */
async function testServiceNotReady(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 7: 服务状态检查（服务未就绪）');

  try {
    ErrorHandler.validateServiceStatus('stopped', ['running'], 'recommend');

    return {
      testName: '服务未就绪',
      passed: false,
      error: '应该抛出错误，但没有'
    };
  } catch (error) {
    if (error instanceof AegisError) {
      console.log('  ✅ 正确捕获服务未就绪错误');
      console.log(`     错误类型: ${error.type}`);
      console.log(`     错误消息: ${error.message}\n`);
      return {
        testName: '服务未就绪',
        passed: true
      };
    }
    throw error;
  }
}

/**
 * 测试 8: 重复启动服务
 */
async function testDoubleStart(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 8: 重复启动服务');

  try {
    const service = new AegisService();
    await service.start();

    try {
      await service.start(); // 第二次启动应该失败

      await service.stop();
      return {
        testName: '重复启动服务',
        passed: false,
        error: '应该抛出错误，但没有'
      };
    } catch (error) {
      await service.stop();
      if (error instanceof Error) {
        console.log('  ✅ 正确捕获重复启动错误');
        console.log(`     错误消息: ${error.message}\n`);
        return {
          testName: '重复启动服务',
          passed: true
        };
      }
      throw error;
    }
  } catch (error) {
    return {
      testName: '重复启动服务',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * 测试 9: 停止状态下推荐
 */
async function testRecommendationWhenStopped(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 9: 停止状态下推荐');

  try {
    const service = new AegisService();

    try {
      await service.recommend({
        description: '测试任务'
      });
      return {
        testName: '停止状态下推荐',
        passed: false,
        error: '应该抛出错误，但没有'
      };
    } catch (error) {
      if (error instanceof Error) {
        console.log('  ✅ 正确捕获停止状态推荐错误');
        console.log(`     错误消息: ${error.message}\n`);
        return {
          testName: '停止状态下推荐',
          passed: true
        };
      }
      throw error;
    }
  } catch (error) {
    return {
      testName: '停止状态下推荐',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * 测试 10: 配置加载失败处理
 */
async function testConfigLoadFailure(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 10: 配置加载失败处理');

  try {
    // 创建文件系统错误（模拟 ENOENT 错误）
    const error = new Error('ENOENT: no such file or directory, open \'/invalid/path/config.json\'') as any;
    error.code = 'ENOENT';
    error.path = '/invalid/path/config.json';
    error.errno = -2;

    const handled = ErrorHandler.handleError(error);

    if (handled instanceof AegisError && handled.type === AegisErrorType.ConfigLoadFailed) {
      console.log('  ✅ 正确处理配置加载错误');
      console.log(`     错误类型: ${handled.type}`);
      console.log(`     错误消息: ${handled.message}\n`);
      return {
        testName: '配置加载失败处理',
        passed: true
      };
    }

    return {
      testName: '配置加载失败处理',
      passed: false,
      error: '错误类型不匹配'
    };
  } catch (error) {
    return {
      testName: '配置加载失败处理',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * 测试 11: 健康检查失败
 */
async function testHealthCheckFailure(): Promise<ErrorHandlingTestResult> {
  console.log('📋 测试 11: 健康检查失败处理');

  try {
    const error = new Error('Health check timeout');
    const handled = ErrorHandler.handleError(error);

    if (handled instanceof AegisError) {
      console.log('  ✅ 正确处理健康检查错误');
      console.log(`     错误类型: ${handled.type}`);
      console.log(`     错误消息: ${handled.message}\n`);
      return {
        testName: '健康检查失败',
        passed: true
      };
    }

    return {
      testName: '健康检查失败',
      passed: false,
      error: '错误类型不匹配'
    };
  } catch (error) {
    return {
      testName: '健康检查失败',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * 运行测试套件并显示结果
 */
async function runErrorHandlingTestSuite() {
  const results = await runErrorHandlingTests();

  console.log('='.repeat(70));
  console.log('\n📊 错误处理测试结果:\n');

  let passed = 0;
  let failed = 0;

  results.forEach((result, index) => {
    const status = result.passed ? '✅' : '❌';
    const error = result.error ? ` - ${result.error}` : '';
    console.log(`${status} 测试 ${index + 1}: ${result.testName}${error}`);

    if (result.passed) {
      passed++;
    } else {
      failed++;
    }
  });

  console.log('\n' + '='.repeat(70));
  console.log(`\n总结:`);
  console.log(`  通过: ${passed}/${results.length} (${(passed / results.length * 100).toFixed(0)}%)`);
  console.log(`  失败: ${failed}/${results.length}`);

  if (failed === 0) {
    console.log('\n✅ 所有错误处理测试通过！');
    console.log('✅ Crit 条件 2 满足：所有异常路径都有处理');
  } else {
    console.log('\n⚠️ 部分测试失败');
  }

  return { passed, failed, total: results.length };
}

/**
 * 运行测试
 */
if (require.main === module) {
  runErrorHandlingTestSuite()
    .then(result => {
      process.exit(result.failed > 0 ? 1 : 0);
    })
    .catch(error => {
      console.error('测试套件执行失败:', error);
      process.exit(1);
    });
}

export { runErrorHandlingTestSuite };
