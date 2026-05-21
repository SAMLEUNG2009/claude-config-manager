# Rust Patterns

## 错误处理
```rust
use anyhow::Result;
use thiserror::Error;

#[derive(Error, Debug)]
enum AppError {
    #[error("not found")]
    NotFound,
    #[error("database error: {0}")]
    Database(#[from] sqlx::Error),
}

fn do_thing() -> Result<()> { ... }
```

## 所有权模式
- 使用 Cow<str> 避免不必要的克隆
- 使用 Arc<Mutex<T>> 共享状态
- 使用 &str 而非 String 作为函数参数

## Web 开发 (Axum)
```rust
async fn handler(Json(body): Json<CreateUser>) -> impl IntoResponse {
    (StatusCode::CREATED, Json(user))
}
```

## 最佳实践
- 使用 impl Trait 灵活返回类型
- 使用 #[derive] 自动实现 trait
- 使用 cfg 条件编译