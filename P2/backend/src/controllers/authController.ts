import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UserService } from '../services/userService';
import { UserRole } from '../models/User';
import { generateToken } from '../utils/jwt';

const userService = new UserService();

export class AuthController {
  async register(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { username, email, password, roles } = req.body;

      if (!username || !email || !password) {
        res.status(400).json({ error: '请提供用户名、邮箱和密码' });
        return;
      }

      // 默认角色：如果没有指定，则同时赋予两种角色
      const userRoles: UserRole[] = roles || [
        UserRole.PUBLISHER,
        UserRole.BIDDER,
      ];

      const user = await userService.createUser(
        username,
        email,
        password,
        userRoles
      );

      const token = generateToken({
        userId: user.id,
        username: user.username,
        roleFlags: user.roleFlags,
      });

      res.status(201).json({
        message: '注册成功',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          roleFlags: user.roleFlags,
        },
      });
    } catch (error: any) {
      console.error('[Auth] Registration error:', error.message);
      res.status(400).json({ 
        error: error.message || '注册失败',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async login(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { usernameOrEmail, password } = req.body;

      if (!usernameOrEmail || !password) {
        res.status(400).json({ error: '请提供用户名/邮箱和密码' });
        return;
      }

      const user = await userService.validateUser(usernameOrEmail, password);

      if (!user) {
        res.status(401).json({ error: '用户名/邮箱或密码错误' });
        return;
      }

      const token = generateToken({
        userId: user.id,
        username: user.username,
        roleFlags: user.roleFlags,
      });

      res.json({
        message: '登录成功',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          roleFlags: user.roleFlags,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || '登录失败' });
    }
  }

  async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const user = await userService.getUserById(req.user.userId);
      if (!user) {
        res.status(404).json({ error: '用户不存在' });
        return;
      }

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        roleFlags: user.roleFlags,
        createdAt: user.createdAt,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || '获取用户信息失败' });
    }
  }

  async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { username, email } = req.body;
      const updates: any = {};

      if (username) updates.username = username;
      if (email) updates.email = email;

      const user = await userService.updateUser(req.user.userId, updates);

      res.json({
        message: '更新成功',
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          roleFlags: user.roleFlags,
        },
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message || '更新失败' });
    }
  }

  async updateRoles(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { roles } = req.body;
      if (!Array.isArray(roles)) {
        res.status(400).json({ error: '请提供有效的角色数组' });
        return;
      }

      const user = await userService.updateUserRoles(
        req.user.userId,
        roles
      );

      const token = generateToken({
        userId: user.id,
        username: user.username,
        roleFlags: user.roleFlags,
      });

      res.json({
        message: '角色更新成功',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          roleFlags: user.roleFlags,
        },
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message || '更新角色失败' });
    }
  }
}
