# LLM Integration

## Prompt 设计
- 明确角色和任务
- 提供示例 (Few-shot)
- 限制输出格式 (JSON mode)
- 分步骤推理 (Chain of Thought)

## API 调用
```typescript
const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [
    { role: "system", content: "You are a helpful assistant." },
    { role: "user", content: prompt }
  ],
  temperature: 0.7,
  max_tokens: 1000
});
```

## 最佳实践
- 流式响应 (streaming) 提升体验
- 重试机制处理 rate limit
- 缓存相同 prompt 的结果
- 监控 token 使用量和成本