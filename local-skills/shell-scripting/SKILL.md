# Shell Scripting

## 脚本模板
```bash
#!/usr/bin/env bash
set -euo pipefail
IFS=$'\n\t'

main() {
    local input="$1"
    echo "Processing: $input"
}

main "$@"
```

## 常用技巧
- "$@" 保留参数空格
- ${var:-default} 默认值
- ${var:?error} 必需检查
- command -v 检查命令是否存在

## 错误处理
```bash
trap 'echo "Error on line $LINENO"; exit 1' ERR
```

## 最佳实践
- 使用 ShellCheck 检查脚本
- 引号保护变量: "$var"
- 使用 mktemp 创建临时文件
- 检查命令返回值