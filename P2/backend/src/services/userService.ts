import { AppDataSource } from '../config/database';
import { User, UserRole } from '../models/User';
import { hashPassword, comparePassword } from '../utils/password';
import { ensureDatabaseInitialized } from '../utils/dbCheck';

export class UserService {
  private get userRepository() {
    ensureDatabaseInitialized();
    return AppDataSource.getRepository(User);
  }

  async createUser(
    username: string,
    email: string,
    password: string,
    roles: UserRole[]
  ): Promise<User> {
    // 检查用户名和邮箱是否已存在
    const existingUser = await this.userRepository.findOne({
      where: [{ username }, { email }],
    });

    if (existingUser) {
      throw new Error('用户名或邮箱已存在');
    }

    const passwordHash = await hashPassword(password);
    const roleFlags = roles.reduce((acc, role) => acc | role, 0);

    const user = this.userRepository.create({
      username,
      email,
      passwordHash,
      roleFlags,
    });

    return await this.userRepository.save(user);
  }

  async getUserById(id: number): Promise<User | null> {
    return await this.userRepository.findOne({ where: { id } });
  }

  async getUserByUsername(username: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { username } });
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { email } });
  }

  async validateUser(
    usernameOrEmail: string,
    password: string
  ): Promise<User | null> {
    const user =
      (await this.getUserByUsername(usernameOrEmail)) ||
      (await this.getUserByEmail(usernameOrEmail));

    if (!user) {
      return null;
    }

    const isValid = await comparePassword(password, user.passwordHash);
    return isValid ? user : null;
  }

  async updateUserRoles(userId: number, roles: UserRole[]): Promise<User> {
    const user = await this.getUserById(userId);
    if (!user) {
      throw new Error('用户不存在');
    }

    const roleFlags = roles.reduce((acc, role) => acc | role, 0);
    user.roleFlags = roleFlags;
    return await this.userRepository.save(user);
  }

  async updateUser(userId: number, updates: Partial<User>): Promise<User> {
    const user = await this.getUserById(userId);
    if (!user) {
      throw new Error('用户不存在');
    }

    Object.assign(user, updates);
    return await this.userRepository.save(user);
  }
}
