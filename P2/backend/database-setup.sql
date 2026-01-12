-- 创建数据库（如果不存在）
CREATE DATABASE IF NOT EXISTS bidding_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE bidding_system;

-- 注意：表结构将由TypeORM自动创建（在开发模式下）
-- 如果您想手动创建表，可以参考以下结构：

-- 用户表
-- CREATE TABLE IF NOT EXISTS users (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   username VARCHAR(255) UNIQUE NOT NULL,
--   email VARCHAR(255) UNIQUE NOT NULL,
--   password_hash VARCHAR(255) NOT NULL,
--   role_flags INT DEFAULT 0,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
-- );

-- 项目表
-- CREATE TABLE IF NOT EXISTS projects (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   publisher_id INT NOT NULL,
--   title VARCHAR(255) NOT NULL,
--   description TEXT NOT NULL,
--   budget_range VARCHAR(100) NOT NULL,
--   deadline DATETIME NOT NULL,
--   status ENUM('draft', 'published', 'closed', 'accepted', 'cancelled') DEFAULT 'draft',
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--   FOREIGN KEY (publisher_id) REFERENCES users(id)
-- );

-- 投标表
-- CREATE TABLE IF NOT EXISTS bids (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   project_id INT NOT NULL,
--   bidder_id INT NOT NULL,
--   price DECIMAL(10, 2) NOT NULL,
--   contact_info TEXT NOT NULL,
--   tech_scope TEXT NOT NULL,
--   status ENUM('pending', 'accepted', 'rejected', 'auto_rejected') DEFAULT 'pending',
--   file_urls JSON,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--   FOREIGN KEY (project_id) REFERENCES projects(id),
--   FOREIGN KEY (bidder_id) REFERENCES users(id)
-- );

-- 通知表
-- CREATE TABLE IF NOT EXISTS notifications (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   user_id INT NOT NULL,
--   type ENUM('new_bid', 'bid_accepted', 'bid_rejected', 'project_cancelled', 'auto_rejected') NOT NULL,
--   title VARCHAR(255) NOT NULL,
--   content TEXT NOT NULL,
--   is_read BOOLEAN DEFAULT FALSE,
--   related_project_id INT,
--   related_bid_id INT,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   FOREIGN KEY (user_id) REFERENCES users(id)
-- );
