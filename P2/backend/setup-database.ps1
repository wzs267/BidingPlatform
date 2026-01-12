# MySQL数据库设置脚本

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  投标平台数据库配置向导" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 提示用户输入MySQL信息
$mysqlUser = Read-Host "请输入MySQL用户名 (默认: root)"
if ([string]::IsNullOrWhiteSpace($mysqlUser)) {
    $mysqlUser = "root"
}

$mysqlPassword = Read-Host "请输入MySQL密码" -AsSecureString
$mysqlPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($mysqlPassword)
)

$mysqlHost = Read-Host "请输入MySQL主机地址 (默认: localhost)"
if ([string]::IsNullOrWhiteSpace($mysqlHost)) {
    $mysqlHost = "localhost"
}

$mysqlPort = Read-Host "请输入MySQL端口 (默认: 3306)"
if ([string]::IsNullOrWhiteSpace($mysqlPort)) {
    $mysqlPort = "3306"
}

Write-Host ""
Write-Host "正在创建数据库..." -ForegroundColor Yellow

# 提示用户输入数据库名称
$dbName = Read-Host "请输入数据库名称 (默认: bidding_system)"
if ([string]::IsNullOrWhiteSpace($dbName)) {
    $dbName = "bidding_system"
}

# 构建MySQL命令
$mysqlCommand = "CREATE DATABASE IF NOT EXISTS $dbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 尝试使用mysql命令行工具
try {
    $env:MYSQL_PWD = $mysqlPasswordPlain
    $result = & mysql -u $mysqlUser -h $mysqlHost -P $mysqlPort -e $mysqlCommand 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ 数据库创建成功！" -ForegroundColor Green
    } else {
        Write-Host "✗ MySQL命令行工具未找到或连接失败" -ForegroundColor Red
        Write-Host "请手动执行以下SQL命令：" -ForegroundColor Yellow
        Write-Host $mysqlCommand -ForegroundColor Cyan
        Write-Host ""
        Write-Host "或者使用MySQL客户端（如phpMyAdmin、MySQL Workbench）执行上述SQL命令" -ForegroundColor Yellow
    }
} catch {
    Write-Host "✗ 无法执行MySQL命令" -ForegroundColor Red
    Write-Host "请手动执行以下SQL命令：" -ForegroundColor Yellow
    Write-Host $mysqlCommand -ForegroundColor Cyan
    Write-Host ""
    Write-Host "或者使用MySQL客户端（如phpMyAdmin、MySQL Workbench）执行上述SQL命令" -ForegroundColor Yellow
}

# 更新.env文件
Write-Host ""
Write-Host "正在更新.env文件..." -ForegroundColor Yellow

$envContent = @"
# 数据库配置
DB_HOST=$mysqlHost
DB_PORT=$mysqlPort
DB_USERNAME=$mysqlUser
DB_PASSWORD=$mysqlPasswordPlain
DB_DATABASE=$dbName

# JWT配置
JWT_SECRET=your-secret-key-change-in-production-please-use-a-random-string
JWT_EXPIRES_IN=7d

# 服务器配置
PORT=3001
NODE_ENV=development

# 文件上传配置
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# 前端URL
FRONTEND_URL=http://localhost:3000
"@

$envContent | Out-File -FilePath ".env" -Encoding utf8 -NoNewline
Write-Host "✓ .env文件已更新" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "配置完成！现在可以启动后端服务了：" -ForegroundColor Green
Write-Host "  npm run dev" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
