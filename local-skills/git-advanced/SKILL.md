# Git Advanced

## 交互式 Rebase
```bash
git rebase -i HEAD~5  # 整理最近5个提交
# pick -> reword/edit/squash/fixup/drop
```

## Bisect 定位 Bug
```bash
git bisect start
git bisect bad HEAD
git bisect good v1.0
# Git 自动二分查找
```

## Cherry-pick
```bash
git cherry-pick abc123  # 选择性合并提交
```

## Stash 高级用法
```bash
git stash push -m "WIP: feature" -- src/
git stash show -p stash@{0}  # 查看 diff
git stash apply stash@{0}    # 保留 stash
```

## Reflog 恢复
```bash
git reflog  # 查看所有操作历史
git reset --hard HEAD@{2}  # 恢复到之前状态
```

## Worktree 并行开发
```bash
git worktree add ../hotfix-branch hotfix
git worktree list
```