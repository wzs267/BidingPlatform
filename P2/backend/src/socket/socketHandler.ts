import { Server, Socket } from 'socket.io';
import { verifyToken, JWTPayload } from '../utils/jwt';
import { AppDataSource } from '../config/database';
import { Notification } from '../models/Notification';

export function setupSocketHandlers(io: Server) {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('未提供认证令牌'));
    }

    try {
      const decoded = verifyToken(token);
      socket.data.user = decoded;
      next();
    } catch (error) {
      next(new Error('无效的认证令牌'));
    }
  });

  io.on('connection', async (socket: Socket & { data: { user: JWTPayload } }) => {
    const userId = socket.data.user.userId;
    console.log(`[Socket] User ${userId} connected`);

    // 加入用户专属房间
    socket.join(`user_${userId}`);

    // 发送未读通知
    const notificationRepository = AppDataSource.getRepository(Notification);
    const unreadNotifications = await notificationRepository.find({
      where: { userId, isRead: false },
      order: { createdAt: 'DESC' },
      take: 10,
    });

    socket.emit('notifications', unreadNotifications);

    socket.on('disconnect', () => {
      console.log(`[Socket] User ${userId} disconnected`);
    });

    socket.on('markAsRead', async (notificationId: number) => {
      try {
        const notification = await notificationRepository.findOne({
          where: { id: notificationId, userId },
        });

        if (notification) {
          notification.isRead = true;
          await notificationRepository.save(notification);
          socket.emit('notificationRead', notificationId);
        }
      } catch (error) {
        console.error('[Socket] Failed to mark notification as read:', error);
      }
    });
  });
}
