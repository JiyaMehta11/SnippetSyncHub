const { User, Snippet } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sequelize = require('../config/db');

exports.register = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        // 1. Duplicate Checks
        const existingEmail = await User.findOne({ where: { email } });
        if (existingEmail) return res.status(409).json({ message: "Email already exists" });

        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) return res.status(409).json({ message: "Username already taken" });

        // 2. Hashing (Try-Catch included in main block)
        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({ 
            username, 
            email, 
            password: hashedPassword 
        });

        res.status(201).json({ success: true, message: "User created successfully" });
    } catch (err) {
        next(err); // Pass to centralized error handler
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // 1. User existence check
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(401).json({ message: "Invalid email or password" });

        // 2. Timing-safe password comparison
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

        // 3. Token generation
        const token = jwt.sign(
            { id: user.id, username: user.username }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1h' }
        );

        res.json({
    success: true,
    token,
    id: user.id,
    username: user.username
});
    } catch (err) {
        next(err);
    }
};

exports.getStats = async (req, res, next) => {
    try {
        const stats = await User.findAll({
            attributes: ['id', 'username', [sequelize.fn('COUNT', sequelize.col('Snippets.id')), 'snippetCount']],
            include: [{ model: Snippet, attributes: [] }],
            group: ['User.id']
        });
        res.json(stats);
    } catch (err) {
        next(err);
    }
};