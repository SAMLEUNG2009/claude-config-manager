# Laravel Patterns

## 路由与控制器
```php
Route::apiResource('posts', PostController::class);
Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('posts', PostController::class);
});
```

## Eloquent 模型
```php
class Post extends Model {
    protected $fillable = ['title', 'body'];

    public function author(): BelongsTo {
        return $this->belongsTo(User::class);
    }
}
```

## 最佳实践
- 使用 Form Request 验证
- 使用 API Resource 序列化
- 使用 Job + Queue 处理耗时任务
- 使用 Event/Listener 解耦业务
- 使用 Scope 封装查询逻辑