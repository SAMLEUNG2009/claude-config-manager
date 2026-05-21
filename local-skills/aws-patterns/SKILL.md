# AWS Patterns

## 常用服务
- EC2: 虚拟机
- Lambda: 无服务器函数
- S3: 对象存储
- RDS: 关系数据库
- DynamoDB: NoSQL
- SQS/SNS: 消息队列
- CloudFront: CDN

## Lambda 最佳实践
```typescript
export const handler = async (event: APIGatewayEvent) => {
  const TABLE = process.env.TABLE_NAME;
  const dynamo = new DynamoDBClient({});
};
```

## 成本优化
- 使用 Reserved Instances
- 使用 Spot Instances
- 设置自动扩缩
- 使用 S3 生命周期策略