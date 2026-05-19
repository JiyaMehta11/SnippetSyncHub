const request = require('supertest');
const createTestApp = require('../helpers/createTestApp');
const { initDatabase, resetDatabase, closeDatabase } = require('../helpers/dbSetup');
const { registerAndLogin, authHeader } = require('../helpers/testUtils');

describe('Snippets API (integration)', () => {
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

  it('creates, reads, updates, and deletes a snippet', async () => {
    const agent = request(app);
    const user = await registerAndLogin(agent);

    const createRes = await agent
      .post('/api/snippets')
      .set(authHeader(user.token))
      .send({
        title: 'Hello World',
        code: 'console.log("hi")',
        language: 'javascript',
        isPrivate: false,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.snippet.title).toBe('Hello World');

    const snippetId = createRes.body.snippet.id;

    const getRes = await agent
      .get(`/api/snippets/${snippetId}`)
      .set(authHeader(user.token));

    expect(getRes.status).toBe(200);
    expect(getRes.body.title).toBe('Hello World');

    const updateRes = await agent
      .put(`/api/snippets/${snippetId}`)
      .set(authHeader(user.token))
      .send({
        title: 'Updated Title',
        code: 'console.log("updated")',
        language: 'javascript',
        isPrivate: false,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.snippet.title).toBe('Updated Title');

    const deleteRes = await agent
      .delete(`/api/snippets/${snippetId}`)
      .set(authHeader(user.token));

    expect(deleteRes.status).toBe(200);
  });

  it('lists only public snippets on /public', async () => {
    const agent = request(app);
    const user = await registerAndLogin(agent);

    await agent
      .post('/api/snippets')
      .set(authHeader(user.token))
      .send({
        title: 'Public Snippet',
        code: 'public code',
        language: 'javascript',
        isPrivate: false,
      });

    await agent
      .post('/api/snippets')
      .set(authHeader(user.token))
      .send({
        title: 'Private Snippet',
        code: 'private code',
        language: 'javascript',
        isPrivate: true,
      });

    const publicRes = await agent.get('/api/snippets/public');

    expect(publicRes.status).toBe(200);
    expect(publicRes.body).toHaveLength(1);
    expect(publicRes.body[0].title).toBe('Public Snippet');
    expect(publicRes.body[0].isPrivate).toBe(false);
  });

  it('denies access to another users private snippet', async () => {
    const agent = request(app);
    const owner = await registerAndLogin(agent, { email: 'owner@test.com' });
    const other = await registerAndLogin(agent, { email: 'other@test.com' });

    const createRes = await agent
      .post('/api/snippets')
      .set(authHeader(owner.token))
      .send({
        title: 'Secret',
        code: 'hidden',
        language: 'javascript',
        isPrivate: true,
      });

    const snippetId = createRes.body.snippet.id;

    const res = await agent
      .get(`/api/snippets/${snippetId}`)
      .set(authHeader(other.token));

    expect(res.status).toBe(403);
  });

  it('returns user snippets on /my-all', async () => {
    const agent = request(app);
    const user = await registerAndLogin(agent);

    await agent
      .post('/api/snippets')
      .set(authHeader(user.token))
      .send({
        title: 'Mine',
        code: 'code',
        language: 'python',
        isPrivate: false,
      });

    const res = await agent
      .get('/api/snippets/my-all')
      .set(authHeader(user.token));

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Mine');
  });
});
