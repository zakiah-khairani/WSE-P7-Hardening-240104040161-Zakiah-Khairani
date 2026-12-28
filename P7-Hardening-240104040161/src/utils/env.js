require('dotenv').config();

function toPositiveInt(value, fallback) {
  const n = Number.parseInt(value, 10);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

const config = {
  port: toPositiveInt(process.env.PORT, 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  rateLimit: toPositiveInt(process.env.RATE_LIMIT, 100),
  rateWindowMinutes: toPositiveInt(process.env.RATE_WINDOW_MINUTES, 15),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173'
};

module.exports = config;
