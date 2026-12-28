const config = require('../utils/env');

// Global error handler: harus dipasang paling akhir.
module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Body JSON tidak valid.';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Body melebihi batas ukuran.';
  }

  // Stack trace hanya ditulis ke log server, tidak dikirim ke client.
  if (status >= 500) console.error(err.stack);

  // Pada production, pesan error internal tidak ditampilkan.
  if (status >= 500 && config.nodeEnv === 'production') {
    message = 'Internal Server Error';
  }

  const body = { status: status >= 500 ? 'error' : 'fail', message };
  if (err.errors) body.errors = err.errors;
  res.status(status).json(body);
};
