const request = require('supertest');
const createTestApp = require('../helpers/createTestApp');
const { initDatabase, resetDatabase, closeDatabase } = require('../helpers/dbSetup');
const { registerAndLogin, authHeader } = require('../helpers/testUtils');

describe('Comments API (integration)', () => {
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

  async function createPublicSnippet(agent, token, title = 'Comment Target') {
    const res = await agent
      .post('/api/snippets')
      .set(authHeader(token))
      .send({
        title,
        code: 'const x = 1;',
        language: 'javascript',
        isPrivate: false,
      });

    return res.body.snippet.id;
  }

  it('adds and lists comments on a public snippet', async () => {
    const agent = request(app);
    const owner = await registerAndLogin(agent, { email: 'owner_c@test.com' });
    const commenter = await registerAndLogin(agent, { email: 'commenter@test.com' });

    const snippetId = await createPublicSnippet(agent, owner.token);

    const addRes = await agent
      .post(`/api/comments/${snippetId}`)
      .set(authHeader(commenter.token))
      .send({ content: 'Great snippet!' });

    expect(addRes.status).toBe(201);
    expect(addRes.body.content).toBe('Great snippet!');

    const listRes = await agent.get(`/api/comments/snippet/${snippetId}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0].content).toBe('Great snippet!');
  });

  it('prevents owner from commenting on own snippet', async () => {
    const agent = request(app);
    const owner = await registerAndLogin(agent, { email: 'owner_self@test.com' });
    const snippetId = await createPublicSnippet(agent, owner.token);

    const res = await agent
      .post(`/api/comments/${snippetId}`)
      .set(authHeader(owner.token))
      .send({ content: 'My own comment' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Owners cannot comment on their own snippets');
  });

  it('prevents comments on private snippets', async () => {
    const agent = request(app);
    const owner = await registerAndLogin(agent, { email: 'owner_priv@test.com' });
    const commenter = await registerAndLogin(agent, { email: 'commenter_priv@test.com' });

    const createRes = await agent
      .post('/api/snippets')
      .set(authHeader(owner.token))
      .send({
        title: 'Private',
        code: 'secret',
        language: 'javascript',
        isPrivate: true,
      });

    const snippetId = createRes.body.snippet.id;

    const res = await agent
      .post(`/api/comments/${snippetId}`)
      .set(authHeader(commenter.token))
      .send({ content: 'Should fail' });

    expect(res.status).toBe(403);
  });
});
