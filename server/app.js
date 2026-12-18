const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const AppError = require('./utils/AppError');
const sanitizeMiddleware = require('./middleware/sanitizeMiddleware');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const profileRoutes = require('./routes/profileRoutes');

const app = express();

app.use(helmet());

const allowedOrigins = env.CLIENT_URL.split(',').map((origin) => origin.trim());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      if (env.NODE_ENV !== 'production') {
        const normalized = origin.replace('127.0.0.1', 'localhost');
        if (allowedOrigins.some((o) => o.replace('127.0.0.1', 'localhost') === normalized)) {
          return callback(null, true);
        }
      }
      return callback(new AppError('Not allowed by CORS', 403));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false }));
app.use(sanitizeMiddleware);

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'JOLT API',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/profile', profileRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
