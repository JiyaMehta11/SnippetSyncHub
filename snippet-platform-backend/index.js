require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const errorHandler = require('./middleware/errorMiddleware');
const rateLimit = require('express-rate-limit');

const app = express();

// 1. GLOBAL SECURITY MIDDLEWARE
app.use(cors());
app.use(express.json());

// Global Rate Limiter (Prevents general DDoS/Spam)
if (process.env.NODE_ENV === 'production') {

    const globalLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 200,
        message: {
            message: "Too many requests from this IP, please try again later."
        }
    });

    app.use(globalLimiter);
}

// 2. ROUTES
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/snippets', require('./routes/snippetRoutes'));
app.use('/api/fork', require('./routes/forkRoutes'));
app.use('/api/comments', require('./routes/commentRoutes'));

// 3. 404 HANDLER (For unknown URLs)
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});

// 4. CENTRALIZED ERROR HANDLER (MUST BE LAST)
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
// Connect DB and Start
sequelize.sync({ force: false }).then(() => {
    console.log('✅ Database Synced');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
}).catch(err => {
    console.error('❌ Database connection failed:', err.message);
});