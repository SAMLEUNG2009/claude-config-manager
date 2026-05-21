# Git Workflow

Git 工作流最佳实践。

## Commit 规范 (Conventional Commits)

类型：feat, fix, refactor, docs, test, chore, perf, ci

示例：
- `feat(auth): add OAuth2 login support`
- `fix(api): handle null response from server`

## 常用操作

```bash
# 交互式 rebase 整理提交
git rebase -i HEAD~3

# 暂存当前工作
git stash push -m "WIP: feature x"
git stash pop

# 查找引入 bug 的提交
git bisect start
git bisect bad HEAD
git bisect good v1.0
```
