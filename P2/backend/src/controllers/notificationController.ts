import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { NotificationService } from '../services/notificationService';

const notificationService = new NotificationService();

export class NotificationController {
  async getNotifications(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const limit = parseInt(req.query.limit as string) || 50;
      const notifications = await notificationService.getNotifications(
        req.user.userId,
        limit
      );

      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ error: error.message || '获取通知失败' });
    }
  }

  async getUnreadCount(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const count = await notificationService.getUnreadCount(req.user.userId);
      res.json({ count });
    } catch (error: any) {
      res.status(500).json({ error: error.message || '获取未读数量失败' });
    }
  }

  async markAsRead(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { id } = req.params;
      await notificationService.markAsRead(parseInt(id), req.user.userId);

      res.json({ message: '已标记为已读' });
    } catch (error: any) {
      res.status(500).json({ error: error.message || '标记失败' });
    }
  }

  async markAllAsRead(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      await notificationService.markAllAsRead(req.user.userId);

      res.json({ message: '已全部标记为已读' });
    } catch (error: any) {
      res.status(500).json({ error: error.message || '标记失败' });
    }
  }
}
