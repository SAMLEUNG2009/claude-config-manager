# Prompt Engineering

## 核心技术
- Zero-shot: 直接提问
- Few-shot: 提供示例
- Chain of Thought: 分步推理
- Self-consistency: 多次采样取共识

## 结构化 Prompt
```
## Role
你是一个资深的代码审查专家

## Task
审查以下代码，找出潜在问题

## Format
输出 JSON: { issues: [{severity, description, suggestion}] }

## Context
{code}
```

## 最佳实践
- 明确输出格式
- 提供充足上下文
- 使用分隔符区分输入和指令
- 迭代优化 prompt
- 设置 temperature 控制创造性