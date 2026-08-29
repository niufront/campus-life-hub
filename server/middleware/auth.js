const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'campus_life_hub_secret';

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, message: '未登录' });
  }

  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ code: 401, message: 'Token 过期或无效' });
  }
};
