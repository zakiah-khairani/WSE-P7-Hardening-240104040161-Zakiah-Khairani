const fs = require('fs');
const path = require('path');
const morgan = require('morgan');
const config = require('../utils/env');

const logDir = path.join(__dirname, '..', '..', 'logs');
fs.mkdirSync(logDir, { recursive: true });

const accessLogStream = fs.createWriteStream(
  path.join(logDir, 'access.log'), { flags: 'a' });

// Log lengkap (format combined) ke file, ringkas (dev) ke konsol.
const fileLogger = morgan('combined', { stream: accessLogStream });
const consoleLogger = morgan('dev');

module.exports = config.nodeEnv === 'test'
  ? [fileLogger]
  : [fileLogger, consoleLogger];
