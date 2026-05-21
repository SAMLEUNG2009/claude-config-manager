# File I/O Patterns

## Node.js 文件操作
```typescript
import { readFile, writeFile } from 'fs/promises';
import { createReadStream } from 'fs';
import { pipeline } from 'stream/promises';

const data = await readFile('file.txt', 'utf-8');
await writeFile('out.txt', 'content');

await pipeline(
  createReadStream('big.csv'),
  transformStream,
  createWriteStream('out.csv')
);
```

## Python 文件操作
```python
with open('file.txt', 'r') as f:
    content = f.read()

for line in open('big.txt'):
    process(line)
```

## 最佳实践
- 使用流处理大文件
- 使用 try-with-resources 确保关闭
- 检查文件存在性
- 使用 tempfile 处理临时文件