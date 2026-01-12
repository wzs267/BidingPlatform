import { Router } from 'express';
import { body } from 'express-validator';
import { AuthController } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const authController = new AuthController();

// 注册
router.post(
  '/register',
  [
    body('username').notEmpty().withMessage('用户名不能为空'),
    body('email').isEmail().withMessage('邮箱格式不正确'),
    body('password').isLength({ min: 6 }).withMessage('密码至少6位'),
  ],
  authController.register.bind(authController)
);

// 登录
router.post(
  '/login',
  [
    body('usernameOrEmail').notEmpty().withMessage('用户名/邮箱不能为空'),
    body('password').notEmpty().withMessage('密码不能为空'),
  ],
  authController.login.bind(authController)
);

// 获取当前用户信息
router.get(
  '/profile',
  authenticateToken,
  authController.getProfile.bind(authController)
);

// 更新用户信息
router.put(
  '/profile',
  authenticateToken,
  authController.updateProfile.bind(authController)
);

// 更新用户角色
router.put(
  '/roles',
  authenticateToken,
  authController.updateRoles.bind(authController)
);

export default router;
