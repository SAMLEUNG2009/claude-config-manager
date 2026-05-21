# WebSocket Patterns

## 服务端 (ws)
```typescript
import { WebSocketServer } from 'ws';
const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws) => {
  ws.on('message', (data) => {
    wss.clients.forEach(client => client.send(data));
  });
});
```

## 客户端重连
```typescript
function connect() {
  const ws = new WebSocket(url);
  ws.onclose = () => setTimeout(connect, 3000);
}
```

## 最佳实践
- 心跳检测保持连接
- 消息格式使用 JSON
- 处理断线重连
- 使用 Socket.IO 简化开发