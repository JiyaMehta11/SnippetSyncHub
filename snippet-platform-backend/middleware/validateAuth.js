const { body, validationResult, checkExact } = require('express-validator');

// Common validation handler
const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation Error",
            errors: errors.array().map(err => ({
                field: err.path,
                message: err.msg
            }))
        });
    }

    next();
};

// REGISTER VALIDATION
const registerRules = [
    checkExact([
        body('username')
            .trim()
            .notEmpty().withMessage('Username is required')
            .isLength({ min: 3, max: 20 }).withMessage('Username must be 3-20 characters')
            .matches(/^[a-zA-Z0-9_]+$/)
            .withMessage('Username can only contain letters, numbers, and underscores'),

        body('email')
            .trim()
            .notEmpty().withMessage('Email is required')
            .isEmail().withMessage('Invalid email format')
            .normalizeEmail(),

        body('password')
            .notEmpty().withMessage('Password is required')
            .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
            .matches(/[a-z]/).withMessage('Password must contain a lowercase letter')
            .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
            .matches(/[0-9]/).withMessage('Password must contain a number')
            .matches(/[@$!%*?&#]/)
            .withMessage('Password must contain a special character')
    ], {
        message: 'Only username, email, and password fields are allowed'
    }),

    validate
];

// LOGIN VALIDATION
const loginRules = [
    checkExact([
        body('email')
            .trim()
            .notEmpty().withMessage('Email is required')
            .isEmail().withMessage('Please provide a valid email'),

        body('password')
            .notEmpty().withMessage('Password is required')
    ], {
        message: 'Only email and password fields are allowed'
    }),

    validate
];

module.exports = {
    registerRules,
    loginRules
};