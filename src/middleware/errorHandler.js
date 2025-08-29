const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    code: statusCode,
    message: err.message || 'An unexpected error occurred on the server.',
  });
};

export default errorHandler;