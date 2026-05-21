# Python Patterns

Python 常用设计模式和最佳实践。

## 类型提示

始终使用类型提示提升代码可读性和 IDE 支持：

```python
from typing import Optional

def get_user(user_id: int) -> Optional[dict]:
    """获取用户信息"""
    ...

# 使用 dataclass
from dataclasses import dataclass

@dataclass
class User:
    id: int
    name: str
    email: str
```

## 错误处理

```python
# 自定义异常
class AppError(Exception):
    pass

class NotFoundError(AppError):
    pass

# 使用上下文管理器
from contextlib import contextmanager

@contextmanager
def db_transaction():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
```

## 异步编程

```python
import asyncio

async def fetch_all(urls: list[str]) -> list[dict]:
    async with aiohttp.ClientSession() as session:
        tasks = [fetch_one(session, url) for url in urls]
        return await asyncio.gather(*tasks)
```

## 项目结构

```
project/
├── src/
│   └── project/
│       ├── __init__.py
│       ├── models/
│       ├── services/
│       ├── api/
│       └── utils/
├── tests/
├── pyproject.toml
└── README.md
```

## 代码风格

- 使用 `ruff` 替代 `flake8` + `isort` + `black`
- 函数不超过 30 行
- 文件不超过 300 行
- 使用 `pathlib` 替代 `os.path`
