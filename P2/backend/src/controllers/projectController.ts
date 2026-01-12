import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ProjectService } from '../services/projectService';
import { UserRole } from '../models/User';

const projectService = new ProjectService();

export class ProjectController {
  async createProject(req: AuthRequest, res: Response): Promise<void> {
    try {
      console.log('[ProjectController] createProject called');
      console.log('[ProjectController] User:', req.user);
      console.log('[ProjectController] Request body:', req.body);

      if (!req.user) {
        console.error('[ProjectController] Unauthenticated request');
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { title, description, budgetRange, deadline } = req.body;

      if (!title || !description || !budgetRange || !deadline) {
        console.error('[ProjectController] Missing required fields:', {
          title: !!title,
          description: !!description,
          budgetRange: !!budgetRange,
          deadline: !!deadline,
        });
        res.status(400).json({ error: '请提供完整的项目信息' });
        return;
      }

      console.log('[ProjectController] Creating project for user:', req.user.userId);
      const project = await projectService.createProject(req.user.userId, {
        title,
        description,
        budgetRange,
        deadline: new Date(deadline),
      });

      console.log('[ProjectController] Project created successfully:', project.id);
      res.status(201).json(project);
    } catch (error: any) {
      console.error('[ProjectController] Error creating project:', error);
      console.error('[ProjectController] Error stack:', error.stack);
      res.status(400).json({ 
        error: error.message || '创建项目失败',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async getProject(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const project = await projectService.getProjectById(parseInt(id));

      if (!project) {
        res.status(404).json({ error: '项目不存在' });
        return;
      }

      res.json(project);
    } catch (error: any) {
      res.status(500).json({ error: error.message || '获取项目失败' });
    }
  }

  async getMyProjects(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const projects = await projectService.getProjectsByPublisher(
        req.user.userId
      );
      res.json(projects);
    } catch (error: any) {
      res.status(500).json({ error: error.message || '获取项目列表失败' });
    }
  }

  async getPublishedProjects(req: AuthRequest, res: Response): Promise<void> {
    try {
      const projects = await projectService.getPublishedProjects();
      res.json(projects);
    } catch (error: any) {
      res.status(500).json({ error: error.message || '获取项目列表失败' });
    }
  }

  async updateProject(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { id } = req.params;
      const updates: any = {};

      if (req.body.title) updates.title = req.body.title;
      if (req.body.description) updates.description = req.body.description;
      if (req.body.budgetRange) updates.budgetRange = req.body.budgetRange;
      if (req.body.deadline) updates.deadline = new Date(req.body.deadline);

      const project = await projectService.updateProject(
        parseInt(id),
        req.user.userId,
        updates
      );

      res.json(project);
    } catch (error: any) {
      res.status(400).json({ error: error.message || '更新项目失败' });
    }
  }

  async publishProject(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { id } = req.params;
      const project = await projectService.publishProject(
        parseInt(id),
        req.user.userId
      );

      res.json({ message: '项目发布成功', project });
    } catch (error: any) {
      res.status(400).json({ error: error.message || '发布项目失败' });
    }
  }

  async cancelProject(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { id } = req.params;
      const project = await projectService.cancelProject(
        parseInt(id),
        req.user.userId
      );

      res.json({ message: '项目已取消', project });
    } catch (error: any) {
      res.status(400).json({ error: error.message || '取消项目失败' });
    }
  }

  async deleteProject(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { id } = req.params;
      await projectService.deleteProject(parseInt(id), req.user.userId);

      res.json({ message: '项目删除成功' });
    } catch (error: any) {
      res.status(400).json({ error: error.message || '删除项目失败' });
    }
  }
}
