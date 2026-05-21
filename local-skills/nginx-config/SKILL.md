# Nginx 配置

## 反向代理
```nginx
server {
    listen 443 ssl http2;
    server_name example.com;

    location /api/ {
        proxy_pass http://backend:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        root /var/www/html;
        try_files $uri $uri/ /index.html;
    }
}
```

## 性能优化
- gzip on 压缩响应
- proxy_cache 缓存后端响应
- open_file_cache 缓存文件描述符
- keepalive_timeout 保持连接

## 安全
- 添加安全响应头
- 限制请求速率
- 配置 CORS