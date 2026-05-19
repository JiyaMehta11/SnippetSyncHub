const errorHandler = require('../../middleware/errorMiddleware');

describe('errorMiddleware (unit)', () => {
  it('returns structured error response with status code', () => {
    const err = new Error('Something broke');
    err.statusCode = 400;

    const req = {};
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Something broke',
      })
    );
  });

  it('defaults to 500 when statusCode is missing', () => {
    const err = new Error('Server error');
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    errorHandler(err, {}, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Server error',
      })
    );
  });
});
