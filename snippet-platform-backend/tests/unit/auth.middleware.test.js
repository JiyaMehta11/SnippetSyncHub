const jwt = require('jsonwebtoken');
const auth = require('../../middleware/auth');

describe('auth middleware (unit)', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = { header: jest.fn() };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
  });

  it('returns 401 when no token is provided', () => {
    req.header.mockReturnValue(undefined);

    auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'No token, access denied' });
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next and sets req.user for a valid token', () => {
    const token = jwt.sign(
      { id: 1, username: 'tester' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    req.header.mockReturnValue(`Bearer ${token}`);

    auth(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toMatchObject({ id: 1, username: 'tester' });
  });

  it('returns 401 for an invalid token', () => {
    req.header.mockReturnValue('Bearer invalid.token.here');

    auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid or malformed token' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 for an expired token', () => {
    const token = jwt.sign(
      { id: 1, username: 'tester' },
      process.env.JWT_SECRET,
      { expiresIn: '-1s' }
    );

    req.header.mockReturnValue(`Bearer ${token}`);

    auth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Token expired, please login again' });
    expect(next).not.toHaveBeenCalled();
  });
});
