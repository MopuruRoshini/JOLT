const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI.
 * When USE_IN_MEMORY_DB=true in non-production environments (or during automated tests),
 * starts an isolated MongoMemoryServer instance backed by real MongoDB storage/wire protocol.
 */
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  let uri = env.MONGODB_URI;

  if (env.NODE_ENV === 'test' || (env.USE_IN_MEMORY_DB && env.NODE_ENV !== 'production')) {
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
    } catch (err) {
      if (env.NODE_ENV === 'test') {
        throw err;
      }
      console.warn('In-memory MongoDB unavailable, falling back to MONGODB_URI:', err.message);
    }
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  if (env.NODE_ENV !== 'test') {
    console.log(`MongoDB connected (${memoryServer ? 'in-memory instance' : mongoose.connection.host})`);
  }

  return mongoose.connection;
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
