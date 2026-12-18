const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const env = require('../config/env');

describe('Authentication & Security API', () => {
  const sampleUser = {
    name: 'Astrid Holm',
    email: 'astrid@jolt.test',
    password: 'StrongPassword123!',
  };

  test('1. Registers a new user and returns JWT without exposing password', async () => {
    const res = await request(app).post('/api/auth/register').send(sampleUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(sampleUser.email);
    expect(res.body.data.user.password).toBeUndefined();

    const stored = await User.findOne({ email: sampleUser.email }).select('+password');
    expect(stored).not.toBeNull();
    expect(stored.password).not.toBe(sampleUser.password);
  });

  test('2. Rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);
    const res = await request(app).post('/api/auth/register').send(sampleUser);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/already exists/i);
  });

  test('3. Logs in an existing user with valid credentials', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);
    const res = await request(app).post('/api/auth/login').send({
      email: sampleUser.email,
      password: sampleUser.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.password).toBeUndefined();
  });

  test('4. Rejects login with an incorrect password', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);
    const res = await request(app).post('/api/auth/login').send({
      email: sampleUser.email,
      password: 'WrongPassword999!',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('5. Enforces JWT protection on /api/auth/me and allows valid tokens', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const reg = await request(app).post('/api/auth/register').send(sampleUser);
    const token = reg.body.data.token;

    const authed = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(authed.status).toBe(200);
    expect(authed.body.data.user.email).toBe(sampleUser.email);
  });

  test('Blocks NoSQL operator injection attempts on login', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: { $gt: '' },
        password: { $ne: '' },
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('Rejects expired JWT tokens with 401', async () => {
    const reg = await request(app).post('/api/auth/register').send(sampleUser);
    const userId = reg.body.data.user._id;
    const expiredToken = jwt.sign({ id: userId }, env.JWT_SECRET, { expiresIn: -10 });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/expired/i);
  });
});
