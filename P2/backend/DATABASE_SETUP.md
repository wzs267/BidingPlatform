# 数据库配置指南

## 步骤1：创建MySQL数据库

在MySQL中执行以下命令创建数据库：

```sql
CREATE DATABASE IF NOT EXISTS bidding_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

或者使用命令行：

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS bidding_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

## 步骤2：配置环境变量

1. 复制 `.env.example` 文件为 `.env`：
   ```bash
   cp .env.example .env
   ```

2. 编辑 `.env` 文件，修改以下配置：
   - `DB_HOST`: MySQL服务器地址（默认：localhost）
   - `DB_PORT`: MySQL端口（默认：3306）
   - `DB_USERNAME`: MySQL用户名（默认：root）
   - `DB_PASSWORD`: MySQL密码（如果设置了密码，请填写）
   - `DB_DATABASE`: 数据库名称（默认：bidding_system）
   - `JWT_SECRET`: JWT密钥（请更改为一个随机字符串）

## 步骤3：启动后端服务

TypeORM会在开发模式下自动创建表结构（`synchronize: true`），所以您不需要手动创建表。

启动后端：
```bash
npm run dev
```

如果一切正常，您会看到：
- "数据库连接成功"
- "服务器运行在 http://localhost:3001"

## 注意事项

- 确保MySQL服务正在运行
- 确保数据库用户有创建表的权限
- 生产环境请将 `NODE_ENV` 设置为 `production`，并关闭 `synchronize`（使用迁移）
