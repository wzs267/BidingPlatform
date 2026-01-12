import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

console.log('========================================');
console.log('  Environment Variables Test');
console.log('========================================\n');

// Check if .env file exists
const envPath = path.resolve(__dirname, '.env');
console.log(`[Test] Looking for .env file at: ${envPath}`);
console.log(`[Test] File exists: ${fs.existsSync(envPath)}\n`);

if (fs.existsSync(envPath)) {
  console.log('[Test] .env file content:');
  const content = fs.readFileSync(envPath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim() && !line.startsWith('#'));
  lines.forEach(line => {
    if (line.includes('PASSWORD')) {
      const [key, ...valueParts] = line.split('=');
      const value = valueParts.join('=');
      console.log(`  ${key.trim()}=${value ? '***' + value.slice(-2) : '(empty)'}`);
    } else {
      console.log(`  ${line.trim()}`);
    }
  });
  console.log('');
}

// Load environment variables
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('[Test] Error loading .env:', result.error);
} else {
  console.log('[Test] .env loaded successfully\n');
}

// Check environment variables
console.log('[Test] Environment variables after loading:');
console.log(`  DB_HOST: ${process.env.DB_HOST || 'NOT SET'}`);
console.log(`  DB_PORT: ${process.env.DB_PORT || 'NOT SET'}`);
console.log(`  DB_USERNAME: ${process.env.DB_USERNAME || 'NOT SET'}`);
console.log(`  DB_DATABASE: ${process.env.DB_DATABASE || 'NOT SET'}`);
const password = process.env.DB_PASSWORD;
console.log(`  DB_PASSWORD: ${password ? '***' + password.slice(-2) + ` (length: ${password.length})` : 'NOT SET!'}`);

console.log('\n[Test] Complete!');
