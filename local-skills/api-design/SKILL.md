# API Design

RESTful API 设计规范。

## URL 设计

GET /api/users - 列表
POST /api/users - 创建
GET /api/users/:id - 详情
PUT /api/users/:id - 更新
DELETE /api/users/:id - 删除

## 响应格式

统一 envelope: { success, data, error, meta }