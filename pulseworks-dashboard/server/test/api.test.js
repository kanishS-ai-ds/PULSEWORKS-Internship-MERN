import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import request from 'supertest';

process.env.JWT_SECRET = 'pulseworks-test-secret';

const state = { users: [], tasks: [], activities: [] };
const User = {
  exists: jest.fn(async ({ email }) => state.users.some((user) => user.email === email)),
  create: jest.fn(async (fields) => {
    const user = { ...fields, _id: String(state.users.length + 1) };
    state.users.push(user);
    return user;
  }),
  findOne: jest.fn(async ({ email }) => state.users.find((user) => user.email === email)),
};
const Task = {
  find: jest.fn((query) => ({
    sort: () => ({
      lean: async () => state.tasks.filter((task) => task.owner === query.owner),
    }),
  })),
  countDocuments: jest.fn(async (query) => state.tasks.filter((task) => (
    task.owner === query.owner && (!query.status || task.status === query.status)
  )).length),
};
const Activity = {
  create: jest.fn(async (activity) => {
    state.activities.push(activity);
    return activity;
  }),
};

jest.unstable_mockModule('../src/models.js', () => ({ User, Task, Activity }));
const { app } = await import('../src/index.js');

async function register(email = 'ava@example.com') {
  return request(app)
    .post('/api/auth/register')
    .send({ name: 'Ava Morgan', email, password: 'secure-pass-123' });
}

describe('PulseWorks API', () => {
  beforeEach(() => {
    state.users.length = 0;
    state.tasks = [
      { _id: 'task-1', title: 'Plan release', status: 'Done', owner: '1' },
      { _id: 'task-2', title: 'Review design', status: 'Doing', owner: '1' },
      { _id: 'task-3', title: 'Write notes', status: 'To do', owner: '1' },
      { _id: 'task-4', title: 'Other user task', status: 'Done', owner: '2' },
    ];
    state.activities.length = 0;
    jest.clearAllMocks();
  });

  test('registers a user and returns an authentication token', async () => {
    const response = await register();

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({ name: 'Ava Morgan', email: 'ava@example.com' });
    expect(response.body.token).toEqual(expect.any(String));
    expect(state.users[0].passwordHash).not.toBe('secure-pass-123');
  });

  test.each([
    [{ name: 'A', email: 'ava@example.com', password: 'secure-pass-123' }, 'name'],
    [{ name: 'Ava', email: 'not-an-email', password: 'secure-pass-123' }, 'email'],
    [{ name: 'Ava', email: 'ava@example.com', password: 'short' }, 'password'],
  ])('rejects invalid registration input (%s)', async (body) => {
    const response = await request(app).post('/api/auth/register').send(body);

    expect(response.status).toBe(400);
    expect(response.body.message).toBeTruthy();
  });

  test('rejects registering an existing email', async () => {
    await register();
    const response = await register();

    expect(response.status).toBe(409);
  });

  test('logs in with valid credentials and rejects an incorrect password', async () => {
    await register();
    const success = await request(app)
      .post('/api/auth/login')
      .send({ email: 'AVA@example.com', password: 'secure-pass-123' });
    const failure = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ava@example.com', password: 'incorrect-password' });

    expect(success.status).toBe(200);
    expect(success.body.token).toEqual(expect.any(String));
    expect(failure.status).toBe(401);
  });

  test('returns dashboard tasks only for the authenticated user', async () => {
    const { body: auth } = await register();
    const response = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${auth.token}`);
    const unauthorized = await request(app).get('/api/tasks');

    expect(response.status).toBe(200);
    expect(response.body.tasks).toHaveLength(3);
    expect(unauthorized.status).toBe(401);
  });

  test('returns analytics counts for the authenticated user', async () => {
    const { body: auth } = await register();
    const response = await request(app)
      .get('/api/analytics')
      .set('Authorization', `Bearer ${auth.token}`);
    const unauthorized = await request(app).get('/api/analytics');

    expect(response.status).toBe(200);
    expect(response.body.analytics).toEqual({
      total: 3,
      todo: 1,
      doing: 1,
      done: 1,
      completionRate: 33,
    });
    expect(unauthorized.status).toBe(401);
  });
});
