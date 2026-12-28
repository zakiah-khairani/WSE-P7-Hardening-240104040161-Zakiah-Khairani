const config = require('./utils/env');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const logger = require('./middlewares/logger');
const limiter = require('./middlewares/limiter');
const errorHandler = require('./middlewares/errorHandler');
const studentRoutes = require('./routes/students.routes');

const app = express();
const startedAt = Date.now();
let totalRequests = 0;

// Middleware keamanan
app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));

// Logging dan penghitung request
app.use(logger);
app.use((req, res, next) => { totalRequests += 1; next(); });

// Parser (dengan batas ukuran) dan rate limiter
app.use(express.json({ limit: '10kb' }));
app.use(limiter);

// Routes
app.use('/api/students', studentRoutes);

// Monitoring endpoint
app.get('/api/info', (req, res) => {
  res.json({
    status: 'success',
    data: {
      name: 'P7 Hardening - Student API',
      version: '1.0.0',
      author: 'Zakiah Khairani',
      nim: '240104040161',
      resource: '/api/students',
      environment: config.nodeEnv
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.round(process.uptime()),
    environment: config.nodeEnv,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/metrics', (req, res) => {
  const memory = process.memoryUsage();
  res.json({
    status: 'success',
    data: {
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      totalRequests,
      memoryMB: {
        rss: Math.round(memory.rss / 1048576),
        heapUsed: Math.round(memory.heapUsed / 1048576)
      },
      nodeVersion: process.version,
      environment: config.nodeEnv,
      timestamp: new Date().toISOString()
    }
  });
});

// Hanya untuk demonstrasi Global Error Handler (nonaktif pada production)
if (config.nodeEnv !== 'production') {
  app.get('/api/error-test', () => {
    throw new Error('Simulasi kesalahan internal server.');
  });
}

// 404 handler global
app.use((req, res, next) => {
  const err = new Error(`Endpoint tidak ditemukan: ${req.method} ${req.originalUrl}`);
  err.status = 404;
  next(err);
});

// Global Error Handler harus paling akhir
app.use(errorHandler);

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port} (${config.nodeEnv})`);
  });
}

module.exports = app;
