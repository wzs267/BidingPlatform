import 'reflect-metadata';
import dotenv from 'dotenv';

// Load environment variables FIRST, before importing anything that uses them
dotenv.config();

import express from 'express';
import cors from 'cors';
import { AppDataSource } from './config/database';
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import bidRoutes from './routes/bids';
import uploadRoutes from './routes/upload';
import notificationRoutes from './routes/notifications';
import { setupSocketHandlers } from './socket/socketHandler';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/notifications', notificationRoutes);

// 静态文件服务
app.use('/uploads', express.static('uploads'));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Socket.io 连接处理
setupSocketHandlers(io);

// 初始化数据库连接
AppDataSource.initialize()
  .then(() => {
    console.log('[DB] Database connected successfully');
    httpServer.listen(PORT, () => {
      console.log(`[Server] Running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('[DB] Connection failed:', error.message);
    process.exit(1);
  });

export { io };
