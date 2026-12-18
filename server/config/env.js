const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProd = NODE_ENV === 'production';

if (isProd && !process.env.JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET environment variable must be set in production.');
}

if (isProd && !process.env.MONGODB_URI) {
  throw new Error('FATAL: MONGODB_URI environment variable must be set in production.');
}

module.exports = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jolt',
  JWT_SECRET: process.env.JWT_SECRET || 'jolt_dev_secret_change_in_production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  USE_IN_MEMORY_DB: process.env.USE_IN_MEMORY_DB === 'true',
};
