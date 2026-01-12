import { AppDataSource } from '../config/database';
import { Bid, BidStatus } from '../models/Bid';
import { Project, ProjectStatus } from '../models/Project';
import { User, UserRole } from '../models/User';
import { Notification, NotificationType } from '../models/Notification';
import { Not } from 'typeorm';
import { io } from '../index';

export class BidService {
  private bidRepository = AppDataSource.getRepository(Bid);
  private projectRepository = AppDataSource.getRepository(Project);
  private userRepository = AppDataSource.getRepository(User);
  private notificationRepository = AppDataSource.getRepository(Notification);

  async createBid(
    bidderId: number,
    projectId: number,
    data: {
      price: number;
      contactInfo: string;
      techScope: string;
      fileUrls?: string[];
    }
  ): Promise<Bid> {
    const bidder = await this.userRepository.findOne({
      where: { id: bidderId },
    });

    if (!bidder) {
      throw new Error('投标方不存在');
    }

    if (!bidder.hasRole(UserRole.BIDDER)) {
      throw new Error('用户没有投标方权限');
    }

    const project = await this.projectRepository.findOne({
      where: { id: projectId },
      relations: ['publisher'],
    });

    if (!project) {
      throw new Error('项目不存在');
    }

    if (project.status !== ProjectStatus.PUBLISHED) {
      throw new Error('项目未发布，无法投标');
    }

    // 检查截止时间
    if (new Date(project.deadline) < new Date()) {
      throw new Error('项目已过期，无法投标');
    }

    // 检查是否已经投过标
    const existingBid = await this.bidRepository.findOne({
      where: { projectId, bidderId },
    });

    if (existingBid) {
      console.log('[BidService] User already has a bid for this project:', {
        bidderId,
        projectId,
        existingBidId: existingBid.id,
        existingBidStatus: existingBid.status,
      });
      throw new Error('您已经投过标了');
    }

    // 不能给自己的项目投标
    if (project.publisherId === bidderId) {
      throw new Error('不能给自己的项目投标');
    }

    const bid = this.bidRepository.create({
      bidderId,
      projectId,
      ...data,
      status: BidStatus.PENDING,
    });

    const savedBid = await this.bidRepository.save(bid);

    // 创建通知给发布方
    const notification = this.notificationRepository.create({
      userId: project.publisherId,
      type: NotificationType.NEW_BID,
      title: '新投标',
      content: `项目"${project.title}"收到新的投标`,
      relatedProjectId: projectId,
      relatedBidId: savedBid.id,
    });

    await this.notificationRepository.save(notification);

    // 发送实时通知
    io.to(`user_${project.publisherId}`).emit('notification', notification);

    return savedBid;
  }

  async getBidById(id: number): Promise<Bid | null> {
    return await this.bidRepository.findOne({
      where: { id },
      relations: ['project', 'bidder'],
    });
  }

  async getBidsByProject(projectId: number): Promise<Bid[]> {
    return await this.bidRepository.find({
      where: { projectId },
      relations: ['bidder'],
      order: { createdAt: 'DESC' },
    });
  }

  async getBidsByBidder(bidderId: number): Promise<Bid[]> {
    return await this.bidRepository.find({
      where: { bidderId },
      relations: ['project'],
      order: { createdAt: 'DESC' },
    });
  }

  async acceptBid(bidId: number, publisherId: number): Promise<Bid> {
    const bid = await this.bidRepository.findOne({
      where: { id: bidId },
      relations: ['project', 'bidder'],
    });

    if (!bid) {
      throw new Error('投标不存在');
    }

    const project = bid.project;
    if (project.publisherId !== publisherId) {
      throw new Error('无权操作此项目的投标');
    }

    if (project.status !== ProjectStatus.PUBLISHED) {
      throw new Error('项目状态不允许接受投标');
    }

    if (bid.status !== BidStatus.PENDING) {
      throw new Error('只能接受待处理的投标');
    }

    // 使用事务处理
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 接受当前投标
      bid.status = BidStatus.ACCEPTED;
      await queryRunner.manager.save(bid);

      // 拒绝其他所有投标
      await queryRunner.manager.update(
        Bid,
        {
          projectId: project.id,
          id: Not(bidId),
          status: BidStatus.PENDING,
        },
        { status: BidStatus.AUTO_REJECTED }
      );

      // 更新项目状态
      project.status = ProjectStatus.ACCEPTED;
      await queryRunner.manager.save(project);

      await queryRunner.commitTransaction();

      // 获取所有被拒绝的投标
      const rejectedBids = await this.bidRepository.find({
        where: {
          projectId: project.id,
          status: BidStatus.AUTO_REJECTED,
        },
        relations: ['bidder'],
      });

      // 创建通知
      const notifications = [];

      // 通知投标方（接受）
      const acceptNotification = this.notificationRepository.create({
        userId: bid.bidderId,
        type: NotificationType.BID_ACCEPTED,
        title: '投标已接受',
        content: `您的投标已被接受：项目"${project.title}"`,
        relatedProjectId: project.id,
        relatedBidId: bid.id,
      });
      notifications.push(acceptNotification);

      // 通知其他投标方（自动拒绝）
      for (const rejectedBid of rejectedBids) {
        const rejectNotification = this.notificationRepository.create({
          userId: rejectedBid.bidderId,
          type: NotificationType.AUTO_REJECTED,
          title: '投标已自动失败',
          content: `项目"${project.title}"已接受其他投标，您的投标自动失败`,
          relatedProjectId: project.id,
          relatedBidId: rejectedBid.id,
        });
        notifications.push(rejectNotification);
      }

      await this.notificationRepository.save(notifications);

      // 发送实时通知
      io.to(`user_${bid.bidderId}`).emit('notification', acceptNotification);
      for (const rejectedBid of rejectedBids) {
        const notification = notifications.find(
          (n) => n.relatedBidId === rejectedBid.id
        );
        if (notification) {
          io.to(`user_${rejectedBid.bidderId}`).emit('notification', notification);
        }
      }

      return bid;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async rejectBid(bidId: number, publisherId: number): Promise<Bid> {
    const bid = await this.bidRepository.findOne({
      where: { id: bidId },
      relations: ['project'],
    });

    if (!bid) {
      throw new Error('投标不存在');
    }

    const project = bid.project;
    if (project.publisherId !== publisherId) {
      throw new Error('无权操作此项目的投标');
    }

    if (bid.status !== BidStatus.PENDING) {
      throw new Error('只能拒绝待处理的投标');
    }

    bid.status = BidStatus.REJECTED;
    const savedBid = await this.bidRepository.save(bid);

    // 创建通知
    const notification = this.notificationRepository.create({
      userId: bid.bidderId,
      type: NotificationType.BID_REJECTED,
      title: '投标已拒绝',
      content: `您的投标已被拒绝：项目"${project.title}"`,
      relatedProjectId: project.id,
      relatedBidId: bid.id,
    });

    await this.notificationRepository.save(notification);

    // 发送实时通知
    io.to(`user_${bid.bidderId}`).emit('notification', notification);

    return savedBid;
  }

  async cancelBid(bidId: number, bidderId: number): Promise<void> {
    const bid = await this.bidRepository.findOne({
      where: { id: bidId, bidderId },
    });

    if (!bid) {
      throw new Error('投标不存在或无权限');
    }

    if (bid.status !== BidStatus.PENDING) {
      throw new Error('只能取消待处理的投标');
    }

    await this.bidRepository.remove(bid);
  }
}
