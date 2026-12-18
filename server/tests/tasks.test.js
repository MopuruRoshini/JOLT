const request = require('supertest');
const app = require('../app');

async function registerAndGetToken(email, name = 'Test User') {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'Password123!',
  });
  return res.body.data.token;
}

describe('Tasks API CRUD, Authorization & Validation', () => {
  test('6. Creates a task for the authenticated user', async () => {
    const token = await registerAndGetToken('owner@jolt.test', 'Owner');
    const dueDate = new Date(Date.now() + 86400000).toISOString();

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Design studio landing layout',
        description: 'Implement organic editorial grid and warm parchment tones',
        priority: 'High',
        status: 'To Do',
        category: 'Design',
        dueDate,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.task.title).toBe('Design studio landing layout');
    expect(res.body.data.task.kanbanColumn).toBe('Backlog');
    expect(res.body.data.task.priority).toBe('High');
  });

  test('7. Edits an existing task', async () => {
    const token = await registerAndGetToken('editor@jolt.test', 'Editor');
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Initial title', priority: 'Low' });

    const taskId = created.body.data.task._id;

    const updated = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Refined editorial title',
        priority: 'Critical',
        category: 'Architecture',
      });

    expect(updated.status).toBe(200);
    expect(updated.body.data.task.title).toBe('Refined editorial title');
    expect(updated.body.data.task.priority).toBe('Critical');
    expect(updated.body.data.task.category).toBe('Architecture');
  });

  test('8. Deletes a task and removes it from queries', async () => {
    const token = await registerAndGetToken('deleter@jolt.test', 'Deleter');
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Temporary task' });

    const taskId = created.body.data.task._id;

    const delRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(delRes.status).toBe(200);

    const fetchRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(fetchRes.status).toBe(404);
  });

  test('9. Updates task status and synchronizes Kanban columns', async () => {
    const token = await registerAndGetToken('kanban@jolt.test', 'Kanban');
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Kanban card test' });

    const taskId = created.body.data.task._id;

    const reviewRes = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ kanbanColumn: 'Review' });

    expect(reviewRes.status).toBe(200);
    expect(reviewRes.body.data.task.kanbanColumn).toBe('Review');
    expect(reviewRes.body.data.task.status).toBe('In Progress');

    const completedRes = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ kanbanColumn: 'Completed' });

    expect(completedRes.status).toBe(200);
    expect(completedRes.body.data.task.status).toBe('Completed');
    expect(completedRes.body.data.task.completedAt).toBeTruthy();
  });

  test('10. Prevents one user from viewing, editing, or deleting another user task', async () => {
    const ownerToken = await registerAndGetToken('userA@jolt.test', 'User A');
    const attackerToken = await registerAndGetToken('userB@jolt.test', 'User B');

    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ title: 'Confidential roadmap' });

    const taskId = created.body.data.task._id;

    const getRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${attackerToken}`);
    expect(getRes.status).toBe(403);

    const putRes = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${attackerToken}`)
      .send({ title: 'Hijacked' });
    expect(putRes.status).toBe(403);

    const delRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${attackerToken}`);
    expect(delRes.status).toBe(403);
  });

  test('11. Rejects invalid task input, invalid ObjectIds, and invalid dates', async () => {
    const token = await registerAndGetToken('validator@jolt.test', 'Validator');

    const emptyTitle = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: '   ', priority: 'InvalidPriority' });
    expect(emptyTitle.status).toBe(400);

    const badDate = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Valid title', dueDate: 'not-a-date' });
    expect(badDate.status).toBe(400);

    const badId = await request(app)
      .get('/api/tasks/not-a-valid-objectid')
      .set('Authorization', `Bearer ${token}`);
    expect(badId.status).toBe(400);
  });

  test('Supports search, priority/status/category filters, and sorting', async () => {
    const token = await registerAndGetToken('filter@jolt.test', 'Filter');

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Alpha task', priority: 'Low', category: 'Ops' });

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Beta critical report', priority: 'Critical', category: 'Editorial' });

    const searchRes = await request(app)
      .get('/api/tasks?search=critical&priority=Critical')
      .set('Authorization', `Bearer ${token}`);

    expect(searchRes.status).toBe(200);
    expect(searchRes.body.count).toBe(1);
    expect(searchRes.body.data.tasks[0].title).toBe('Beta critical report');
  });

  test('Rejects invalid status and kanbanColumn values on PATCH /api/tasks/:id/status', async () => {
    const token = await registerAndGetToken('statusval@jolt.test', 'Status Validator');
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Status check task' });

    const taskId = created.body.data.task._id;

    const badStatus = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Archived' });
    expect(badStatus.status).toBe(400);

    const badColumn = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ kanbanColumn: 'NonExistentColumn' });
    expect(badColumn.status).toBe(400);

    const emptyPatch = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(emptyPatch.status).toBe(400);
  });

  // --- Status ↔ Kanban column consistency tests ---

  test('12. Rejects POST /api/tasks with status "Completed" + kanbanColumn "Backlog"', async () => {
    const token = await registerAndGetToken('conflict1@jolt.test', 'Conflict 1');
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Conflict task', status: 'Completed', kanbanColumn: 'Backlog' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Cannot combine.*Completed.*Backlog/);
  });

  test('13. Rejects POST /api/tasks with status "To Do" + kanbanColumn "Completed"', async () => {
    const token = await registerAndGetToken('conflict2@jolt.test', 'Conflict 2');
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Conflict task', status: 'To Do', kanbanColumn: 'Completed' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Cannot combine.*To Do.*Completed/);
  });

  test('14. Rejects PUT /api/tasks/:id with status "In Progress" + kanbanColumn "Backlog"', async () => {
    const token = await registerAndGetToken('conflict3@jolt.test', 'Conflict 3');
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Normal task' });
    const taskId = created.body.data.task._id;

    const res = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'In Progress', kanbanColumn: 'Backlog' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Cannot combine.*In Progress.*Backlog/);
  });

  test('15. Rejects PATCH /api/tasks/:id/status with status "Completed" + kanbanColumn "In Progress"', async () => {
    const token = await registerAndGetToken('conflict4@jolt.test', 'Conflict 4');
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Normal task' });
    const taskId = created.body.data.task._id;

    const res = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Completed', kanbanColumn: 'In Progress' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Cannot combine.*Completed.*In Progress/);
  });

  test('16. Accepts valid consistent combinations on POST', async () => {
    const token = await registerAndGetToken('valid1@jolt.test', 'Valid 1');

    const res1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Completed + Completed', status: 'Completed', kanbanColumn: 'Completed' });
    expect(res1.status).toBe(201);
    expect(res1.body.data.task.status).toBe('Completed');
    expect(res1.body.data.task.kanbanColumn).toBe('Completed');
    expect(res1.body.data.task.completedAt).toBeTruthy();

    const res2 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'To Do + Backlog', status: 'To Do', kanbanColumn: 'Backlog' });
    expect(res2.status).toBe(201);
    expect(res2.body.data.task.status).toBe('To Do');
    expect(res2.body.data.task.kanbanColumn).toBe('Backlog');

    const res3 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'In Progress + In Progress', status: 'In Progress', kanbanColumn: 'In Progress' });
    expect(res3.status).toBe(201);
    expect(res3.body.data.task.status).toBe('In Progress');
    expect(res3.body.data.task.kanbanColumn).toBe('In Progress');

    const res4 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'In Progress + Review', status: 'In Progress', kanbanColumn: 'Review' });
    expect(res4.status).toBe(201);
    expect(res4.body.data.task.status).toBe('In Progress');
    expect(res4.body.data.task.kanbanColumn).toBe('Review');
  });

  test('17. Preserves single-field updates and auto-derives the counterpart', async () => {
    const token = await registerAndGetToken('single@jolt.test', 'Single Field');
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Single field test' });
    const taskId = created.body.data.task._id;

    // Only send kanbanColumn: status should derive to "In Progress"
    const res1 = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ kanbanColumn: 'In Progress' });
    expect(res1.status).toBe(200);
    expect(res1.body.data.task.kanbanColumn).toBe('In Progress');
    expect(res1.body.data.task.status).toBe('In Progress');

    // Only send status: kanbanColumn should derive to "In Progress" (keeps Review if it was Review)
    const res2 = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'In Progress' });
    expect(res2.status).toBe(200);
    expect(res2.body.data.task.status).toBe('In Progress');
    expect(res2.body.data.task.kanbanColumn).toBe('In Progress'); // default from resolveStatusAndColumn

    // Only send status to Completed: kanbanColumn should derive to Completed
    const res3 = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Completed' });
    expect(res3.status).toBe(200);
    expect(res3.body.data.task.status).toBe('Completed');
    expect(res3.body.data.task.kanbanColumn).toBe('Completed');
    expect(res3.body.data.task.completedAt).toBeTruthy();
  });

  test('18. Accepts valid consistent combinations on PUT', async () => {
    const token = await registerAndGetToken('validput@jolt.test', 'Valid PUT');
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'For PUT test' });
    const taskId = created.body.data.task._id;

    const res = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Completed', kanbanColumn: 'Completed' });
    expect(res.status).toBe(200);
    expect(res.body.data.task.status).toBe('Completed');
    expect(res.body.data.task.kanbanColumn).toBe('Completed');
    expect(res.body.data.task.completedAt).toBeTruthy();
  });
});
