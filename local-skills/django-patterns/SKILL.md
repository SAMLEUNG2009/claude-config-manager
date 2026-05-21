# Django Patterns

## 项目结构
```
apps/
  users/        # 用户模块
    models.py
    serializers.py
    views.py
    urls.py
  core/         # 公共模块
```

## Model 设计
```python
class Article(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        ordering = ['-created_at']
```

## DRF 序列化
```python
class ArticleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Article
        fields = '__all__'
```

## 最佳实践
- 使用 select_related/prefetch_related 优化查询
- 使用 F() 表达式避免竞态
- 自定义 User model 继承 AbstractUser