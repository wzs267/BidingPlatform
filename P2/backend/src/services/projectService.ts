import { AppDataSource } from '../config/database';
import { Project, ProjectStatus } from '../models/Project';
import { User, UserRole } from '../models/User';

export class ProjectService {
  private projectRepository = AppDataSource.getRepository(Project);
  private userRepository = AppDataSource.getRepository(User);

  async createProject(
    publisherId: number,
    data: {
      title: string;
      description: string;
      budgetRange: string;
      deadline: Date;
    }
  ): Promise<Project> {
    const publisher = await this.userRepository.findOne({
      where: { id: publisherId },
    });

    if (!publisher) {
      throw new Error('发布方不存在');
    }

    if (!publisher.hasRole(UserRole.PUBLISHER)) {
      throw new Error('用户没有发布方权限');
    }

    const project = this.projectRepository.create({
      publisherId,
      ...data,
      status: ProjectStatus.DRAFT,
    });

    return await this.projectRepository.save(project);
  }

  async getProjectById(id: number): Promise<Project | null> {
    return await this.projectRepository.findOne({
      where: { id },
      relations: ['publisher', 'bids', 'bids.bidder'],
    });
  }

  async getProjectsByPublisher(publisherId: number): Promise<Project[]> {
    return await this.projectRepository.find({
      where: { publisherId },
      relations: ['bids'],
      order: { createdAt: 'DESC' },
    });
  }

  async getPublishedProjects(): Promise<Project[]> {
    return await this.projectRepository.find({
      where: { status: ProjectStatus.PUBLISHED },
      relations: ['publisher'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateProject(
    id: number,
    publisherId: number,
    updates: Partial<Project>
  ): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id, publisherId },
    });

    if (!project) {
      throw new Error('项目不存在或无权限');
    }

    // 如果项目已接受或取消，不允许修改
    if (
      project.status === ProjectStatus.ACCEPTED ||
      project.status === ProjectStatus.CANCELLED
    ) {
      throw new Error('项目已结束，无法修改');
    }

    Object.assign(project, updates);
    return await this.projectRepository.save(project);
  }

  async publishProject(id: number, publisherId: number): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id, publisherId },
    });

    if (!project) {
      throw new Error('项目不存在或无权限');
    }

    if (project.status !== ProjectStatus.DRAFT) {
      throw new Error('只能发布草稿状态的项目');
    }

    // 检查截止时间是否已过
    if (new Date(project.deadline) < new Date()) {
      throw new Error('截止时间不能早于当前时间');
    }

    project.status = ProjectStatus.PUBLISHED;
    return await this.projectRepository.save(project);
  }

  async cancelProject(id: number, publisherId: number): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id, publisherId },
      relations: ['bids'],
    });

    if (!project) {
      throw new Error('项目不存在或无权限');
    }

    if (
      project.status === ProjectStatus.ACCEPTED ||
      project.status === ProjectStatus.CANCELLED
    ) {
      throw new Error('项目已结束');
    }

    project.status = ProjectStatus.CANCELLED;
    return await this.projectRepository.save(project);
  }

  async deleteProject(id: number, publisherId: number): Promise<void> {
    const project = await this.projectRepository.findOne({
      where: { id, publisherId },
    });

    if (!project) {
      throw new Error('项目不存在或无权限');
    }

    // 只能删除草稿状态的项目
    if (project.status !== ProjectStatus.DRAFT) {
      throw new Error('只能删除草稿状态的项目');
    }

    await this.projectRepository.remove(project);
  }
}
