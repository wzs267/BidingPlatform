import 'reflect-metadata';
import dotenv from 'dotenv';
import { AppDataSource } from './src/config/database';

dotenv.config();

async function testDatabaseConnection() {
  console.log('========================================');
  console.log('  Database Connection Test');
  console.log('========================================\n');

  console.log('Database Configuration:');
  console.log(`  Host: ${process.env.DB_HOST || 'localhost'}`);
  console.log(`  Port: ${process.env.DB_PORT || '3306'}`);
  console.log(`  Username: ${process.env.DB_USERNAME || 'root'}`);
  console.log(`  Database: ${process.env.DB_DATABASE || 'bidding_system'}`);
  console.log(`  Password: ${process.env.DB_PASSWORD ? '***' : '(empty)'}\n`);

  try {
    console.log('[DB] Connecting to database...');
    await AppDataSource.initialize();
    console.log('[DB] Connection successful!\n');

    console.log('[DB] Checking table structure...');
    const tables = await AppDataSource.query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = '${process.env.DB_DATABASE || 'bidding_system'}'
    `);

    if (tables.length === 0) {
      console.log('[DB] No tables found');
      console.log('[DB] TypeORM will create tables automatically on startup (synchronize: true)\n');
    } else {
      console.log(`[DB] Found ${tables.length} table(s):`);
      tables.forEach((table: any) => {
        console.log(`  - ${table.TABLE_NAME}`);
      });
      console.log('');
    }

    // Check users table
    try {
      const userCount = await AppDataSource.query('SELECT COUNT(*) as count FROM users');
      console.log(`[DB] users table exists, current user count: ${userCount[0].count}`);
    } catch (error: any) {
      console.log('[DB] users table does not exist or cannot be accessed');
      console.log(`[DB] Error: ${error.message}`);
    }

    await AppDataSource.destroy();
    console.log('\n[DB] Test completed successfully!');
  } catch (error: any) {
    console.error('\n[DB] Connection failed!');
    console.error('[DB] Error:', error.message);
    console.error('\nPossible reasons:');
    console.error('  1. MySQL service is not running');
    console.error('  2. Database configuration error (check .env file)');
    console.error('  3. Database does not exist (need to create database first)');
    console.error('  4. Incorrect username or password');
    console.error('  5. Network connection issue');
    process.exit(1);
  }
}

testDatabaseConnection();
