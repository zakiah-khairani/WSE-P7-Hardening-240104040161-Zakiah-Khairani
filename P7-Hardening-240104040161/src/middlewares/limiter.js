const rateLimit = require('express-rate-limit');
const config = require('../utils/env');

module.exports = rateLimit({
  windowMs: config.rateWindowMinutes * 60 * 1000,
  limit: config.rateLimit,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'fail', message: 'Terlalu banyak request, coba lagi nanti.' }
});
