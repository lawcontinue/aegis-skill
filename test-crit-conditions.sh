#!/bin/bash

echo "🧪 Aegis Skill - Crit的3个条件测试"
echo "========================================"
echo ""

cd "$(dirname "$0")"

echo "📋 条件1: 并发测试（100并发）"
echo "----------------------------------------"
npx ts-node src/test-concurrency.ts
RESULT1=$?
echo ""

echo "📋 条件2: 错误处理测试"
echo "----------------------------------------"
npx ts-node src/test-error-handling.ts
RESULT2=$?
echo ""

echo "📋 条件3: 压力测试（1000 req/s）"
echo "----------------------------------------"
npx ts-node src/test-stress.ts
RESULT3=$?
echo ""

echo "========================================"
echo "📊 总结"
echo "----------------------------------------"
echo "条件1（并发测试）: $([ $RESULT1 -eq 0 ] && echo '✅ 通过' || echo '❌ 失败')"
echo "条件2（错误处理）: $([ $RESULT2 -eq 0 ] && echo '✅ 通过' || echo '❌ 失败')"
echo "条件3（压力测试）: $([ $RESULT3 -eq 0 ] && echo '✅ 通过' || echo '❌ 失败')"
echo ""

if [ $RESULT1 -eq 0 ] && [ $RESULT2 -eq 0 ] && [ $RESULT3 -eq 0 ]; then
    echo "🎉 所有Crit条件通过！Aegis可以进入Week 3集成。"
    exit 0
else
    echo "⚠️  部分条件未通过，需要修复后再继续。"
    exit 1
fi
