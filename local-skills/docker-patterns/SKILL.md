# Docker Patterns

Docker 最佳实践。

## 多阶段构建

构建阶段复制源码并编译，生产阶段只复制产物。

## 要点

- Alpine 基础镜像
- 利用缓存层
- 不以 root 运行
- .dockerignore 排除无关文件
- 每容器一进程