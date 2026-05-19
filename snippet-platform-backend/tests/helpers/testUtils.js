const DEFAULT_PASSWORD = 'Password1!';

async function registerUser(agent, overrides = {}) {
  const payload = {
    username: overrides.username || `user_${Date.now()}`,
    email: overrides.email || `user_${Date.now()}@test.com`,
    password: overrides.password || DEFAULT_PASSWORD,
  };

  const res = await agent.post('/api/auth/register').send(payload);
  return { res, payload };
}

async function loginUser(agent, email, password = DEFAULT_PASSWORD) {
  return agent.post('/api/auth/login').send({ email, password });
}

async function registerAndLogin(agent, overrides = {}) {
  const { payload } = await registerUser(agent, overrides);
  const loginRes = await loginUser(agent, payload.email, payload.password);

  return {
    token: loginRes.body.token,
    id: loginRes.body.id,
    username: loginRes.body.username,
    email: payload.email,
    password: payload.password,
  };
}

function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}

module.exports = {
  DEFAULT_PASSWORD,
  registerUser,
  loginUser,
  registerAndLogin,
  authHeader,
};
