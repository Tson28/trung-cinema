const jwt = require('jsonwebtoken');

const config = {
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};

const generateAccessToken = (userId, role) => {
  return jwt.sign({ userId, role }, config.jwtAccessSecret, { expiresIn: config.jwtAccessExpiresIn });
};

const generateRefreshToken = (userId, role) => {
  return jwt.sign({ userId, role }, config.jwtRefreshSecret, { expiresIn: config.jwtRefreshExpiresIn });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, config.jwtAccessSecret);
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, config.jwtRefreshSecret);
};

module.exports = {
  config,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
