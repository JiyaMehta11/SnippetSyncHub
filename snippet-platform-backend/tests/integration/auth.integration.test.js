const request = require('supertest');
const createTestApp = require('../helpers/createTestApp');
const { initDatabase, resetDatabase, closeDatabase } = require('../helpers/dbSetup');
const { registerUser, loginUser, registerAndLogin, authHeader } = require('../helpers/testUtils');

describe('Auth API (integration)', () => {
  let app;

  beforeAll(async () => {
    app = createTestApp();
    await initDatabase();
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  it('registers a new user', async () => {
    const { res } = await registerUser(request(app), {
      username: 'newuser',
      email: 'newuser@test.com',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('rejects duplicate email on register', async () => {
    const agent = request(app);
    await registerUser(agent, { username: 'user1', email: 'dup@test.com' });

    const { res } = await registerUser(agent, {
      username: 'user2',
      email: 'dup@test.com',
    });

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Email already exists');
  });

  it('logs in with valid credentials and returns a token', async () => {
    const agent = request(app);
    const { payload } = await registerUser(agent, {
      username: 'loginuser',
      email: 'login@test.com',
    });

    const res = await loginUser(agent, payload.email, payload.password);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.username).toBe('loginuser');
  });

  it('rejects login with wrong password', async () => {
    const agent = request(app);
    const { payload } = await registerUser(agent, { email: 'wrongpass@test.com' });

    const res = await agent
      .post('/api/auth/login')
      .send({ email: payload.email, password: 'WrongPass1!' });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('returns user stats for authenticated user', async () => {
    const agent = request(app);
    const user = await registerAndLogin(agent);

    const res = await agent
      .get('/api/auth/stats')
      .set(authHeader(user.token));

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((u) => u.username === user.username)).toBe(true);
  });

  it('blocks stats without authentication', async () => {
    const res = await request(app).get('/api/auth/stats');

    expect(res.status).toBe(401);
  });
});
