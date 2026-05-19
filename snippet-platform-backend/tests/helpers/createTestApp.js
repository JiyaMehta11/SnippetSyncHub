const express = require('express');
const cors = require('cors');
const errorHandler = require('../../middleware/errorMiddleware');

function createTestApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/auth', require('../../routes/authRoutes'));
  app.use('/api/snippets', require('../../routes/snippetRoutes'));
  app.use('/api/fork', require('../../routes/forkRoutes'));
  app.use('/api/comments', require('../../routes/commentRoutes'));

  app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  app.use(errorHandler);

  return app;
}

module.exports = createTestApp;
