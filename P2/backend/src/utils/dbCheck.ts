import { AppDataSource } from '../config/database';

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    if (!AppDataSource.isInitialized) {
      console.log('[DB] Initializing database connection...');
      await AppDataSource.initialize();
    }
    return AppDataSource.isInitialized;
  } catch (error) {
    console.error('[DB] Connection check failed:', error);
    return false;
  }
}

export function ensureDatabaseInitialized(): void {
  if (!AppDataSource.isInitialized) {
    throw new Error('Database connection not initialized. Please check database configuration and connection status.');
  }
}
