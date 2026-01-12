import dotenv from 'dotenv';
import path from 'path';
import { DataSource } from 'typeorm';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Bid } from '../models/Bid';
import { Notification } from '../models/Notification';

// Ensure environment variables are loaded
if (!process.env.DB_PASSWORD) {
  const envPath = path.resolve(__dirname, '../../.env');
  dotenv.config({ path: envPath });
}

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'bidding_system',
  synchronize: process.env.NODE_ENV === 'development',
  // Only log errors, not all queries
  logging: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : false,
  entities: [User, Project, Bid, Notification],
  migrations: ['src/migrations/**/*.ts'],
  subscribers: ['src/subscribers/**/*.ts'],
});
