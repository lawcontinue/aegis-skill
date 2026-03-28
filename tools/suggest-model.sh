#!/bin/bash
#
# Aegis Skill - 模型建议 CLI 工具
#
# 作者: Aegis Team
# 版本: v1.0
# 用途: 根据任务描述推荐最佳模型
#

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Emoji 映射
EMOJI_SUGGEST="💡"
EMOJI_CODE="💻"
EMOJI_LONG="📜"
EMOJI_REASON="🧠"
EMOJI_SPEED="⚡"
EMOJI_COST="💰"

# 任务分析函数
analyze_task() {
    local task="$1"

    # 检测关键词
    local has_long_context=0
    local has_code=0
    local has_reasoning=0
    local is_simple=0

    # 长上下文检测
    if echo "$task" | grep -qiE "合同|文档|长篇|论文|分析.*章|阅读|总结"; then
        has_long_context=1
    fi

    # 代码检测
    if echo "$task" | grep -qiE "代码|编程|实现|函数|算法|debug|脚本"; then
        has_code=1
    fi

    # 推理检测
    if echo "$task" | grep -qiE "分析|设计|架构|推理|策略|优化|方案"; then
        has_reasoning=1
    fi

    # 简单问答检测
    if echo "$task" | grep -qiE "什么是|哪里|谁|怎么.*简单|翻译.*句"; then
        is_simple=1
    fi

    # 输出分析结果（JSON格式给 Node.js 脚本）
    echo "{\"has_long_context\":$has_long_context,\"has_code\":$has_code,\"has_reasoning\":$has_reasoning,\"is_simple\":$is_simple}"
}

# 推荐模型函数
recommend_model() {
    local analysis="$1"
    local has_long_context=$(echo "$analysis" | jq -r '.has_long_context')
    local has_code=$(echo "$analysis" | jq -r '.has_code')
    local has_reasoning=$(echo "$analysis" | jq -r '.has_reasoning')
    local is_simple=$(echo "$analysis" | jq -r '.is_simple')

    # 推荐逻辑（简化版）
    if [ "$has_long_context" = "1" ]; then
        # 长上下文任务
        echo "{\"model\":\"kimi-k2.5\",\"provider\":\"moonshot\",\"displayName\":\"Kimi-K2.5\",\"reason\":\"需要长上下文支持（262K tokens）\",\"cost\":0.002,\"latency\":200,\"confidence\":0.95}"
    elif [ "$has_code" = "1" ]; then
        # 代码生成任务
        echo "{\"model\":\"deepseek-coder\",\"provider\":\"deepseek\",\"displayName\":\"DeepSeek-Coder\",\"reason\":\"代码生成任务\",\"cost\":0.0002,\"latency\":150,\"confidence\":0.85}"
    elif [ "$has_reasoning" = "1" ]; then
        # 复杂推理任务
        echo "{\"model\":\"deepseek-reasoner\",\"provider\":\"deepseek\",\"displayName\":\"DeepSeek-Reasoner\",\"reason\":\"复杂推理任务\",\"cost\":0.001,\"latency\":250,\"confidence\":0.90}"
    elif [ "$is_simple" = "1" ]; then
        # 简单问答
        echo "{\"model\":\"qwen-flash\",\"provider\":\"qwen\",\"displayName\":\"Qwen-Flash\",\"reason\":\"快速响应\",\"cost\":0.00002,\"latency\":80,\"confidence\":0.95}"
    else
        # 默认推荐
        echo "{\"model\":\"qwen-3.5-plus\",\"provider\":\"qwen\",\"displayName\":\"Qwen-3.5-Plus\",\"reason\":\"默认推荐 Qwen 3.5 Plus（平衡性能、成本、速度）\",\"cost\":0.001,\"latency\":150,\"confidence\":0.80}"
    fi
}

# 格式化输出函数
format_output() {
    local suggestion="$1"
    local format="${2:-standard}"

    local model=$(echo "$suggestion" | jq -r '.displayName')
    local reason=$(echo "$suggestion" | jq -r '.reason')
    local cost=$(echo "$suggestion" | jq -r '.cost')
    local latency=$(echo "$suggestion" | jq -r '.latency')
    local confidence=$(echo "$suggestion" | jq -r '.confidence')

    if [ "$format" = "minimal" ]; then
        # 简洁格式
        echo "${EMOJI_SUGGEST} 推荐 ${model}（${EMOJI_COST}\$${cost} | ${EMOJI_SPEED}${latency}ms）"
    elif [ "$format" = "json" ]; then
        # JSON 格式
        echo "$suggestion" | jq '.'
    else
        # 标准格式（默认）
        echo ""
        echo "${EMOJI_SUGGEST} **Aegis 模型建议**"
        echo ""
        echo "**推荐模型**: ${model}"
        echo "**理由**: ${reason}"
        echo ""
        echo "**预估**:"
        echo "  ${EMOJI_COST} 成本: \$${cost}"
        echo "  ${EMOJI_SPEED} 延迟: ${latency}ms"
        local confidence_pct=$(awk "BEGIN {print int($confidence * 100)}")
        echo "  📊 置信度: ${confidence_pct}%"
        echo ""
        echo "**操作**:"
        echo "  1. 🚀 应用 (默认) - 使用 ${model}"
        echo "  2. ⏭️  忽略 - 使用当前模型"
        echo "  3. 📖 了解更多 - 查看推荐理由"
        echo ""
    fi
}

# 主函数
main() {
    local task="$1"
    local format="${2:-standard}"

    # 检查输入
    if [ -z "$task" ]; then
        echo "❌ 错误: 请提供任务描述"
        echo ""
        echo "用法: $0 \"任务描述\" [格式]"
        echo ""
        echo "格式选项:"
        echo "  minimal   - 简洁格式（1-2行）"
        echo "  standard  - 标准格式（3-5行，默认）"
        echo "  json      - JSON 格式"
        echo ""
        echo "示例:"
        echo "  $0 \"帮我分析这份法律合同，大概有 50 页\""
        echo "  $0 \"用 Python 实现一个二叉搜索树\" minimal"
        echo ""
        exit 1
    fi

    # 检查依赖
    if ! command -v jq &> /dev/null; then
        echo "⚠️  警告: 未安装 jq，输出可能不够美观"
        echo "   安装: brew install jq"
        echo ""
    fi

    # 分析任务
    local analysis=$(analyze_task "$task")

    # 推荐模型
    local suggestion=$(recommend_model "$analysis")

    # 格式化输出
    format_output "$suggestion" "$format"
}

# 运行主函数
main "$@"
