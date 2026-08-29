module.exports = (err, req, res, next) => {
  console.error('[Error]', err.stack || err.message);

  const status = err.status || 500;
  res.status(status).json({
    code: status,
    message: err.message || '服务器内部错误',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};
