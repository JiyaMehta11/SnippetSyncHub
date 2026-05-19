const request = require('supertest');
const createTestApp = require('../helpers/createTestApp');
const { initDatabase, resetDatabase, closeDatabase } = require('../helpers/dbSetup');
const { registerAndLogin, authHeader } = require('../helpers/testUtils');

describe('Fork API (integration)', () => {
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

  it('forks a public snippet for another user', async () => {
    const agent = request(app);
    const owner = await registerAndLogin(agent, { email: 'fork_owner@test.com' });
    const forker = await registerAndLogin(agent, { email: 'forker@test.com' });

    const createRes = await agent
      .post('/api/snippets')
      .set(authHeader(owner.token))
      .send({
        title: 'Original',
        code: 'original code',
        language: 'javascript',
        isPrivate: false,
      });

    const snippetId = createRes.body.snippet.id;

    const forkRes = await agent
      .post(`/api/fork/${snippetId}`)
      .set(authHeader(forker.token));

    expect(forkRes.status).toBe(201);
    expect(forkRes.body.title).toBe('Original');
    expect(forkRes.body.parentId).toBe(snippetId);
    expect(forkRes.body.UserId).toBe(forker.id);
    expect(forkRes.body.isPrivate).toBe(false);
  });

  it('prevents forking own snippet', async () => {
    const agent = request(app);
    const owner = await registerAndLogin(agent, { email: 'fork_self@test.com' });

    const createRes = await agent
      .post('/api/snippets')
      .set(authHeader(owner.token))
      .send({
        title: 'Mine',
        code: 'code',
        language: 'javascript',
        isPrivate: false,
      });

    const snippetId = createRes.body.snippet.id;

    const res = await agent
      .post(`/api/fork/${snippetId}`)
      .set(authHeader(owner.token));

    expect(res.status).toBe(403);
    expect(res.body.message).toBe('You cannot fork your own snippet.');
  });

  it('prevents forking a private snippet', async () => {
    const agent = request(app);
    const owner = await registerAndLogin(agent, { email: 'fork_priv_owner@test.com' });
    const forker = await registerAndLogin(agent, { email: 'fork_priv_forker@test.com' });

    const createRes = await agent
      .post('/api/snippets')
      .set(authHeader(owner.token))
      .send({
        title: 'Private Original',
        code: 'secret',
        language: 'javascript',
        isPrivate: true,
      });

    const snippetId = createRes.body.snippet.id;

    const res = await agent
      .post(`/api/fork/${snippetId}`)
      .set(authHeader(forker.token));

    expect(res.status).toBe(403);
    expect(res.body.message).toBe('You cannot fork a private snippet.');
  });
});
