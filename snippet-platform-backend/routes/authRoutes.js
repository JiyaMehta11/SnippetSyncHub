const router = require('express').Router();
const authCtrl = require('../controllers/authController');
const { registerRules, loginRules } = require('../middleware/validateAuth');
const auth = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

// Brute-force protection: 5 attempts per 15 minutes
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: { message: "Too many login attempts. Please try again in 15 minutes." }
});

router.post('/register', registerRules, authCtrl.register);
router.post('/login', loginLimiter, loginRules, authCtrl.login);
router.get('/stats', auth, authCtrl.getStats);

module.exports = router;