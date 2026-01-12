import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { UserRole } from '../models/User';

export function requireRole(role: UserRole) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      console.error('[RoleCheck] Unauthenticated request');
      res.status(401).json({ error: '未认证' });
      return;
    }

    const hasRole = (req.user.roleFlags & role) === role;
    console.log('[RoleCheck] User role check:', {
      userId: req.user.userId,
      requiredRole: role,
      userRoleFlags: req.user.roleFlags,
      hasRole,
    });

    if (!hasRole) {
      console.error('[RoleCheck] Insufficient permissions:', {
        userId: req.user.userId,
        requiredRole: role,
        userRoleFlags: req.user.roleFlags,
      });
      res.status(403).json({ error: '权限不足' });
      return;
    }

    next();
  };
}
