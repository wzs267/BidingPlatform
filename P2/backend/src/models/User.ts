import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Project } from './Project';
import { Bid } from './Bid';
import { Notification } from './Notification';

export enum UserRole {
  PUBLISHER = 1, // 发布方
  BIDDER = 2,    // 投标方
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, type: 'varchar', length: 255 })
  username: string;

  @Column({ unique: true, type: 'varchar', length: 255 })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash: string;

  @Column({ name: 'role_flags', type: 'int', default: 0 })
  roleFlags: number; // 位掩码: 1=发布方, 2=投标方, 3=两者都有

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Project, (project) => project.publisher)
  projects: Project[];

  @OneToMany(() => Bid, (bid) => bid.bidder)
  bids: Bid[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];

  // 辅助方法：检查是否有某个角色
  hasRole(role: UserRole): boolean {
    return (this.roleFlags & role) === role;
  }

  // 添加角色
  addRole(role: UserRole): void {
    this.roleFlags |= role;
  }

  // 移除角色
  removeRole(role: UserRole): void {
    this.roleFlags &= ~role;
  }
}
