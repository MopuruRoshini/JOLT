const request = require('supertest');
const app = require('../app');

async function createAuthedUser(email) {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Analytics Tester',
    email,
    password: 'Password123!',
  });
  return res.body.data.token;
}

describe('Analytics & Profile API', () => {
  test('12. Computes accurate overview, productivity, and distribution metrics from MongoDB', async () => {
    const token = await createAuthedUser('metrics@jolt.test');

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 2);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);

    // 1. Completed task
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Completed item',
        priority: 'High',
        status: 'Completed',
        category: 'Engineering',
      });

    // 2. Overdue To Do task
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Overdue item',
        priority: 'Critical',
        status: 'To Do',
        category: 'Engineering',
        dueDate: yesterday.toISOString(),
      });

    // 3. In Progress upcoming task
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Active item',
        priority: 'Medium',
        status: 'In Progress',
        category: 'Design',
        dueDate: tomorrow.toISOString(),
      });

    const overviewRes = await request(app)
      .get('/api/analytics/overview')
      .set('Authorization', `Bearer ${token}`);

    expect(overviewRes.status).toBe(200);
    const ov = overviewRes.body.data;
    expect(ov.totalTasks).toBe(3);
    expect(ov.completedTasks).toBe(1);
    expect(ov.pendingTasks).toBe(1);
    expect(ov.inProgressTasks).toBe(1);
    expect(ov.overdueTasks).toBe(1);
    expect(ov.completionPercentage).toBe(33);
    expect(ov.upcomingDeadlines.length).toBe(2);

    const distRes = await request(app)
      .get('/api/analytics/distribution')
      .set('Authorization', `Bearer ${token}`);

    expect(distRes.status).toBe(200);
    const engCat = distRes.body.data.categoryBreakdown.find((c) => c.category === 'Engineering');
    expect(engCat.total).toBe(2);
    expect(engCat.completed).toBe(1);

    const prodRes = await request(app)
      .get('/api/analytics/productivity')
      .set('Authorization', `Bearer ${token}`);

    expect(prodRes.status).toBe(200);
    expect(prodRes.body.data.dailyTrend.length).toBe(7);
    expect(prodRes.body.data.weeklyTrend.length).toBe(4);
  });

  test('Profile fetch, update, and password change work securely', async () => {
    const token = await createAuthedUser('profile@jolt.test');

    const updateRes = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Updated Name',
        roleTitle: 'Systems Designer',
        bio: 'Focused on architectural software craft.',
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.user.name).toBe('Updated Name');
    expect(updateRes.body.data.user.roleTitle).toBe('Systems Designer');

    const badPassRes = await request(app)
      .put('/api/profile/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'WrongPassword!',
        newPassword: 'NewStrongPassword123!',
      });
    expect(badPassRes.status).toBe(401);

    const goodPassRes = await request(app)
      .put('/api/profile/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'Password123!',
        newPassword: 'NewStrongPassword123!',
      });
    expect(goodPassRes.status).toBe(200);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'profile@jolt.test',
      password: 'NewStrongPassword123!',
    });
    expect(loginRes.status).toBe(200);
  });
});
