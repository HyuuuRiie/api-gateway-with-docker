const AppError = require('../utils/AppError');

const extractUser = (req, res, next) => {
  const userId   = req.headers['x-user-id'];
  const username = req.headers['x-username'];
  const roles    = req.headers['x-user-roles'];

  if (!userId)
    return next(new AppError('Not valid gateaway', 401));

  req.user = {
    sub:      userId,
    username: username || '',
    roles:    roles ? roles.split(',') : [],
  };

  next();
};

module.exports = extractUser;