# FastAPI Patterns

## 项目结构
```
app/
  api/v1/       # 路由
  core/         # 配置、安全
  models/       # SQLAlchemy 模型
  schemas/      # Pydantic 模型
  services/     # 业务逻辑
  main.py
```

## 依赖注入
```python
async def get_db():
    async with AsyncSession() as session:
        yield session

@router.get('/users/{id}')
async def get_user(id: int, db: AsyncSession = Depends(get_db)):
    return await db.get(User, id)
```

## Pydantic 模型
```python
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)

class Config:
    from_attributes = True
```

## 最佳实践
- 使用 async/await 处理 I/O
- Pydantic v2 用 model_validator
- 使用 BackgroundTasks 处理异步任务