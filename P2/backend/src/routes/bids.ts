import { Router } from 'express';
import { body, param } from 'express-validator';
import { BidController } from '../controllers/bidController';
import { authenticateToken } from '../middleware/auth';
import { requireRole } from '../middleware/roleCheck';
import { UserRole } from '../models/User';

const router = Router();
const bidController = new BidController();

// 创建投标（需要投标方权限）
router.post(
  '/',
  authenticateToken,
  requireRole(UserRole.BIDDER),
  [
    body('projectId').isInt().withMessage('项目ID必须是整数'),
    body('price').isFloat({ min: 0 }).withMessage('价格必须是正数'),
    body('contactInfo').notEmpty().withMessage('联系方式不能为空'),
    body('techScope').notEmpty().withMessage('技术范围不能为空'),
  ],
  bidController.createBid.bind(bidController)
);

// 获取我的投标（投标方）
router.get(
  '/my',
  authenticateToken,
  requireRole(UserRole.BIDDER),
  bidController.getMyBids.bind(bidController)
);

// 获取项目的所有投标（发布方）
router.get(
  '/project/:projectId',
  authenticateToken,
  bidController.getBidsByProject.bind(bidController)
);

// 获取投标详情
router.get(
  '/:id',
  authenticateToken,
  [param('id').isInt().withMessage('投标ID必须是整数')],
  bidController.getBid.bind(bidController)
);

// 接受投标（发布方）
router.post(
  '/:id/accept',
  authenticateToken,
  requireRole(UserRole.PUBLISHER),
  [param('id').isInt().withMessage('投标ID必须是整数')],
  bidController.acceptBid.bind(bidController)
);

// 拒绝投标（发布方）
router.post(
  '/:id/reject',
  authenticateToken,
  requireRole(UserRole.PUBLISHER),
  [param('id').isInt().withMessage('投标ID必须是整数')],
  bidController.rejectBid.bind(bidController)
);

// 取消投标（投标方）
router.delete(
  '/:id',
  authenticateToken,
  requireRole(UserRole.BIDDER),
  [param('id').isInt().withMessage('投标ID必须是整数')],
  bidController.cancelBid.bind(bidController)
);

export default router;
