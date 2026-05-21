# LangChain Patterns

## 链式调用
```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

prompt = ChatPromptTemplate.from_template("...")
chain = prompt | llm | StrOutputParser()
result = chain.invoke({"input": "..."})
```

## RAG 模式
- 文档加载 -> 分块 -> 嵌入 -> 向量存储
- 检索 -> 增强 -> 生成

## Agent 模式
```python
from langchain.agents import create_tool_calling_agent
agent = create_tool_calling_agent(llm, tools, prompt)
```

## 最佳实践
- 使用 LCEL (LangChain Expression Language)
- 使用 LangSmith 追踪调试
- 使用向量数据库 (Pinecone/Chroma) 存储嵌入