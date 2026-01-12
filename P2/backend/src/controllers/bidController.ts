import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { BidService } from '../services/bidService';
import { UserRole } from '../models/User';

const bidService = new BidService();

export class BidController {
  async createBid(req: AuthRequest, res: Response): Promise<void> {
    try {
      console.log('[BidController] createBid called');
      console.log('[BidController] User:', req.user?.userId);

      if (!req.user) {
        console.error('[BidController] Unauthenticated request');
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { projectId, price, contactInfo, techScope, fileUrls } = req.body;
      console.log('[BidController] Request body:', {
        projectId,
        price,
        hasContactInfo: !!contactInfo,
        hasTechScope: !!techScope,
        fileUrlsCount: fileUrls?.length || 0,
      });

      if (!projectId || !price || !contactInfo || !techScope) {
        console.error('[BidController] Missing required fields');
        res.status(400).json({ error: '请提供完整的投标信息' });
        return;
      }

      console.log('[BidController] Creating bid for user:', req.user.userId, 'project:', projectId);
      const bid = await bidService.createBid(req.user.userId, projectId, {
        price: parseFloat(price),
        contactInfo,
        techScope,
        fileUrls: fileUrls || [],
      });

      console.log('[BidController] Bid created successfully:', bid.id);
      res.status(201).json(bid);
    } catch (error: any) {
      console.error('[BidController] Error creating bid:', error.message);
      console.error('[BidController] Error stack:', error.stack);
      res.status(400).json({ error: error.message || '创建投标失败' });
    }
  }

  async getBid(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const bid = await bidService.getBidById(parseInt(id));

      if (!bid) {
        res.status(404).json({ error: '投标不存在' });
        return;
      }

      res.json(bid);
    } catch (error: any) {
      res.status(500).json({ error: error.message || '获取投标失败' });
    }
  }

  async getBidsByProject(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { projectId } = req.params;
      const bids = await bidService.getBidsByProject(parseInt(projectId));
      res.json(bids);
    } catch (error: any) {
      res.status(500).json({ error: error.message || '获取投标列表失败' });
    }
  }

  async getMyBids(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const bids = await bidService.getBidsByBidder(req.user.userId);
      res.json(bids);
    } catch (error: any) {
      res.status(500).json({ error: error.message || '获取投标列表失败' });
    }
  }

  async acceptBid(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { id } = req.params;
      const bid = await bidService.acceptBid(parseInt(id), req.user.userId);

      res.json({ message: '投标已接受', bid });
    } catch (error: any) {
      res.status(400).json({ error: error.message || '接受投标失败' });
    }
  }

  async rejectBid(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { id } = req.params;
      const bid = await bidService.rejectBid(parseInt(id), req.user.userId);

      res.json({ message: '投标已拒绝', bid });
    } catch (error: any) {
      res.status(400).json({ error: error.message || '拒绝投标失败' });
    }
  }

  async cancelBid(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }

      const { id } = req.params;
      await bidService.cancelBid(parseInt(id), req.user.userId);

      res.json({ message: '投标已取消' });
    } catch (error: any) {
      res.status(400).json({ error: error.message || '取消投标失败' });
    }
  }
}
