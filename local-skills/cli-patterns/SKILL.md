# CLI Patterns

## 参数解析 (Commander)
```typescript
import { Command } from 'commander';
const program = new Command();

program
  .name('mycli')
  .description('My CLI tool')
  .version('1.0.0');

program
  .command('init')
  .option('-f, --force', 'Force overwrite')
  .action((options) => { ... });

program.parse();
```

## 交互式提示 (Inquirer)
```typescript
import inquirer from 'inquirer';
const answers = await inquirer.prompt([
  { type: 'input', name: 'name', message: 'Project name?' },
  { type: 'list', name: 'template', message: 'Template?', choices: ['ts', 'js'] }
]);
```

## 最佳实践
- 使用 chalk 添加颜色
- 使用 ora 显示加载状态
- 提供 --help 文档