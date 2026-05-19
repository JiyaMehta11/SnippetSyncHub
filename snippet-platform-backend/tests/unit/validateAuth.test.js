const express = require('express');
const request = require('supertest');
const { registerRules, loginRules } = require('../../middleware/validateAuth');

function buildApp(rules) {
  const app = express();
  app.use(express.json());
  app.post('/test', rules, (req, res) => res.status(200).json({ ok: true }));
  return app;
}

describe('validateAuth middleware (unit)', () => {
  describe('registerRules', () => {
    it('rejects invalid registration payload', async () => {
      const app = buildApp(registerRules);

      const res = await request(app)
        .post('/test')
        .send({
          username: 'ab',
          email: 'not-an-email',
          password: 'weak',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Validation Error');
      expect(Array.isArray(res.body.errors)).toBe(true);
    });

    it('accepts valid registration payload', async () => {
      const app = buildApp(registerRules);

      const res = await request(app)
        .post('/test')
        .send({
          username: 'valid_user',
          email: 'valid@test.com',
          password: 'Password1!',
        });

      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
    });
  });

  describe('loginRules', () => {
    it('rejects invalid login payload', async () => {
      const app = buildApp(loginRules);

      const res = await request(app)
        .post('/test')
        .send({ email: 'bad-email', password: '' });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Validation Error');
    });

    it('accepts valid login payload', async () => {
      const app = buildApp(loginRules);

      const res = await request(app)
        .post('/test')
        .send({ email: 'user@test.com', password: 'Password1!' });

      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
    });
  });
});
