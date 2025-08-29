const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    code: 404,
    message: `Not Found - The requested URL ${req.originalUrl} was not found on this server.`,
  });
};

export default notFoundHandler;