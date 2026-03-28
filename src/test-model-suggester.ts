/**
 * Aegis Skill - 模型建议器测试
 *
 * 作者: 忒弥斯 (T-Mind) 🔮
 * 版本: v1.0
 * 创建时间: 2026-03-28
 */

import { ModelSuggester } from './model-suggester';

/**
 * 测试用例
 */
interface TestCase {
  name: string;
  description: string;
  expectedModel: string;
  expectedProvider?: string;
}

/**
 * 测试用例列表
 */
const TEST_CASES: TestCase[] = [
  {
    name: '长文档分析',
    description: '帮我分析这份法律合同，大概有 50 页',
    expectedModel: 'kimi-k2.5',
    expectedProvider: 'moonshot'
  },
  {
    name: '代码生成',
    description: '用 Python 实现一个二叉搜索树',
    expectedModel: 'deepseek-coder',
    expectedProvider: 'deepseek'
  },
  {
    name: '复杂推理',
    description: '分析并设计一个高并发的电商系统架构，需要考虑分布式、缓存、数据库分片等技术方案',
    expectedModel: 'deepseek-reasoner',
    expectedProvider: 'deepseek'
  },
  {
    name: '快速响应',
    description: '法国的首都是哪里',
    expectedModel: 'qwen-flash',
    expectedProvider: 'qwen'
  },
  {
    name: '默认任务',
    description: '什么是人工智能',
    expectedModel: 'qwen3.5-plus',
    expectedProvider: 'qwen'
  }
];

/**
 * 运行测试
 */
function runTests() {
  console.log('🧪 Aegis 模型建议器测试\n');
  console.log('=' .repeat(60));

  const suggester = new ModelSuggester();

  let passed = 0;
  let failed = 0;

  for (const testCase of TEST_CASES) {
    console.log(`\n📋 测试: ${testCase.name}`);
    console.log(`   描述: ${testCase.description.substring(0, 50)}...`);

    // 分析任务
    const features = suggester.analyzeTask(testCase.description);
    const suggestion = suggester.suggest({
      description: testCase.description,
      complexity: features.complexity || 'medium',
      requiresCode: features.requiresCode || false,
      requiresLongContext: features.requiresLongContext || false,
      requiresReasoning: features.requiresReasoning || false,
      priority: features.priority || 'balanced'
    });

    // 验证结果
    const modelMatch = suggestion.model === testCase.expectedModel;
    const providerMatch = testCase.expectedProvider
      ? suggestion.provider === testCase.expectedProvider
      : true;

    if (modelMatch && providerMatch) {
      console.log(`   ✅ 通过: ${suggestion.modelDisplayName} (${suggestion.provider})`);
      passed++;
    } else {
      console.log(`   ❌ 失败: 期望 ${testCase.expectedModel}，实际 ${suggestion.model}`);
      failed++;
    }
  }

  // 统计结果
  console.log('\n' + '='.repeat(60));
  console.log(`\n📊 测试结果:`);
  console.log(`   通过: ${passed}/${TEST_CASES.length} (${(passed / TEST_CASES.length * 100).toFixed(0)}%)`);
  console.log(`   失败: ${failed}/${TEST_CASES.length}`);

  if (failed === 0) {
    console.log('\n✅ 所有测试通过！');
  } else {
    console.log('\n⚠️  部分测试失败，需要调整规则');
  }

  return { passed, failed, total: TEST_CASES.length };
}

// 运行测试
if (require.main === module) {
  const result = runTests();
  process.exit(result.failed > 0 ? 1 : 0);
}

export { runTests };
