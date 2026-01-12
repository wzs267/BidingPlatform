# 投标平台

一个支持投标方和发布方双重身份的全栈投标竞标平台。

## 技术栈

- **前端**: React + TypeScript + Vite + Ant Design
- **后端**: Node.js + Express + TypeScript + TypeORM
- **数据库**: MySQL
- **实时通信**: Socket.io

## 项目结构

```
P2/
├── backend/          # 后端服务
│   ├── src/          # 源代码
│   ├── uploads/      # 文件上传目录
│   └── .env          # 环境变量配置
├── frontend/         # 前端应用
│   ├── src/          # 源代码
│   └── public/       # 静态资源
└── README.md
```

## 环境要求

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0 (随 Node.js 一起安装)
- **MySQL**: >= 8.0

## 安装 Node.js 和 npm

### Windows

1. 访问 [Node.js 官网](https://nodejs.org/)
2. 下载 LTS 版本（推荐）
3. 运行安装程序，按默认选项安装
4. 验证安装：
```powershell
node --version
npm --version
```

### macOS

使用 Homebrew：
```bash
brew install node
```

或从官网下载安装包。

### Linux (Ubuntu/Debian)

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

验证安装：
```bash
node --version
npm --version
```

## 快速开始

### 步骤 1: 克隆项目（如果从 Git 获取）

```bash
git clone <repository-url>
cd P2
```

### 步骤 2: 安装后端依赖

```bash
cd backend
npm install
```

### 步骤 3: 配置数据库

#### 3.1 创建 MySQL 数据库

使用 MySQL 客户端（命令行或图形工具）执行：

```sql
CREATE DATABASE IF NOT EXISTS bidding_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

或使用命令行：

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS bidding_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

#### 3.2 配置环境变量

**方法 1: 使用自动化脚本（推荐）**

在 `backend` 目录下运行：

```powershell
# Windows PowerShell
.\setup-database.ps1
```

脚本会提示您输入：
- MySQL 用户名（默认: root）
- MySQL 密码
- MySQL 主机地址（默认: localhost）
- MySQL 端口（默认: 3306）
- 数据库名称（默认: bidding_system）

**方法 2: 手动配置**

1. 在 `backend` 目录下创建 `.env` 文件（如果不存在）
2. 复制以下内容并修改：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
DB_DATABASE=bidding_system

# JWT配置
JWT_SECRET=your-secret-key-change-in-production-please-use-a-random-string
JWT_EXPIRES_IN=7d

# 服务器配置
PORT=3001
NODE_ENV=development

# 文件上传配置
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# 前端URL（用于CORS和Socket.io）
FRONTEND_URL=http://localhost:3000
```

**重要提示**：
- 将 `DB_PASSWORD` 替换为您的 MySQL root 密码
- 将 `JWT_SECRET` 替换为一个随机字符串（用于生产环境）

### 步骤 4: 启动后端服务

```bash
cd backend
npm run dev
```

如果一切正常，您会看到：
```
[DB] Database connected successfully
[Server] Running on http://localhost:3001
```

**注意**：TypeORM 会在开发模式下自动创建所有表结构，无需手动创建。

### 步骤 5: 安装前端依赖

打开新的终端窗口：

```bash
cd frontend
npm install
```

### 步骤 6: 启动前端服务

```bash
npm run dev
```

前端服务将在 http://localhost:3000 启动。

### 步骤 7: 访问应用

在浏览器中打开 http://localhost:3000

## 使用指南

### 首次使用

1. **注册账号**
   - 访问 http://localhost:3000
   - 点击"立即注册"
   - 填写用户名、邮箱、密码
   - 选择身份（发布方、投标方或两者）

2. **登录**
   - 使用注册的账号登录

3. **发布项目**（发布方）
   - 点击"我的项目"
   - 点击"创建项目"
   - 填写项目信息并发布

4. **提交投标**（投标方）
   - 点击"可投标项目"
   - 选择项目并点击"投标"
   - 填写投标信息并提交

### 功能说明

- **双重身份**：用户可以在发布方和投标方之间切换
- **实时通知**：投标状态变化会实时通知相关用户
- **文件上传**：投标时可以上传相关文件
- **自动拒绝**：发布方接受一个投标后，其他投标自动失败

## 开发说明

### 后端 API 端点

- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `GET /api/auth/profile` - 获取用户信息
- `GET /api/projects/my` - 获取我的项目
- `GET /api/projects/published` - 获取已发布项目
- `POST /api/projects` - 创建项目
- `POST /api/bids` - 创建投标
- `GET /api/bids/my` - 获取我的投标

完整 API 文档请参考代码中的路由定义。

### 数据库表结构

- **users** - 用户表
- **projects** - 项目表
- **bids** - 投标表
- **notifications** - 通知表

表结构由 TypeORM 自动管理（开发模式下）。

## 故障排除

### 数据库连接失败

1. 检查 MySQL 服务是否运行
2. 确认 `.env` 文件中的数据库配置正确
3. 确认数据库已创建
4. 检查用户名和密码是否正确

### 端口被占用

- 后端默认端口：3001
- 前端默认端口：3000

如果端口被占用，可以：
- 修改 `backend/.env` 中的 `PORT`
- 修改 `frontend/vite.config.ts` 中的端口配置

### 依赖安装失败

```bash
# 清除缓存后重新安装
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### 前端编译错误

检查 Node.js 版本：
```bash
node --version  # 应该是 >= 18
```

## 生产环境部署

1. 设置 `NODE_ENV=production`
2. 关闭 TypeORM 的 `synchronize`（使用迁移）
3. 使用强密码的 JWT_SECRET
4. 配置 HTTPS
5. 使用环境变量管理敏感信息
6. 配置反向代理（如 Nginx）

## 功能特性

- ✅ 用户认证（注册、登录、JWT）
- ✅ 双重身份管理（投标方/发布方）
- ✅ 项目发布与管理
- ✅ 投标提交与管理
- ✅ 实时通知（Socket.io）
- ✅ 文件上传
- ✅ 自动投标状态管理
- ✅ 权限控制

## 许可证

MIT
