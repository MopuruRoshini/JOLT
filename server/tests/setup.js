const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');

beforeAll(async () => {
  await connectDB();
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await disconnectDB();
});
