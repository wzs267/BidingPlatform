import { Router } from 'express';
import { body, param } from 'express-validator';
import { ProjectController } from '../controllers/projectController';
import { authenticateToken } from '../middleware/auth';
import { requireRole } from '../middleware/roleCheck';
import { UserRole } from '../models/User';

const router = Router();
const projectController = new ProjectController();

// 创建项目（需要发布方权限）
router.post(
  '/',
  authenticateToken,
  requireRole(UserRole.PUBLISHER),
  [
    body('title').notEmpty().withMessage('标题不能为空'),
    body('description').notEmpty().withMessage('描述不能为空'),
    body('budgetRange').notEmpty().withMessage('预算范围不能为空'),
    body('deadline').isISO8601().withMessage('截止时间格式不正确'),
  ],
  projectController.createProject.bind(projectController)
);

// 获取我的项目（发布方）
router.get(
  '/my',
  authenticateToken,
  requireRole(UserRole.PUBLISHER),
  projectController.getMyProjects.bind(projectController)
);

// 获取已发布的项目列表（所有人可见）
router.get(
  '/published',
  projectController.getPublishedProjects.bind(projectController)
);

// 获取项目详情
router.get(
  '/:id',
  [param('id').isInt().withMessage('项目ID必须是整数')],
  projectController.getProject.bind(projectController)
);

// 更新项目（需要发布方权限）
router.put(
  '/:id',
  authenticateToken,
  requireRole(UserRole.PUBLISHER),
  [param('id').isInt().withMessage('项目ID必须是整数')],
  projectController.updateProject.bind(projectController)
);

// 发布项目
router.post(
  '/:id/publish',
  authenticateToken,
  requireRole(UserRole.PUBLISHER),
  [param('id').isInt().withMessage('项目ID必须是整数')],
  projectController.publishProject.bind(projectController)
);

// 取消项目
router.post(
  '/:id/cancel',
  authenticateToken,
  requireRole(UserRole.PUBLISHER),
  [param('id').isInt().withMessage('项目ID必须是整数')],
  projectController.cancelProject.bind(projectController)
);

// 删除项目
router.delete(
  '/:id',
  authenticateToken,
  requireRole(UserRole.PUBLISHER),
  [param('id').isInt().withMessage('项目ID必须是整数')],
  projectController.deleteProject.bind(projectController)
);

export default router;
