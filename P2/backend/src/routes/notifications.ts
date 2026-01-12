import { Router } from 'express';
import { NotificationController } from '../controllers/notificationController';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const notificationController = new NotificationController();

router.get(
  '/',
  authenticateToken,
  notificationController.getNotifications.bind(notificationController)
);

router.get(
  '/unread-count',
  authenticateToken,
  notificationController.getUnreadCount.bind(notificationController)
);

router.post(
  '/:id/read',
  authenticateToken,
  notificationController.markAsRead.bind(notificationController)
);

router.post(
  '/read-all',
  authenticateToken,
  notificationController.markAllAsRead.bind(notificationController)
);

export default router;
