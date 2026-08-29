const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const SECRET = process.env.JWT_SECRET || 'campus_life_hub_secret';

exports.register = async (req, res, next) => {
  try {
    const { username, password, nickname } = req.body;
    if (!username || !password) {
      return res.status(400).json({ code: 400, message: '用户名和密码不能为空' });
    }

    const exists = await User.findOne({ where: { username } });
    if (exists) {
      return res.status(400).json({ code: 400, message: '用户名已存在' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password_hash, nickname: nickname || username });

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET, { expiresIn: '7d' });
    res.json({ code: 200, data: { token, user: { id: user.id, username: user.username, nickname: user.nickname, role: user.role } } });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ code: 400, message: '用户名和密码不能为空' });
    }

    const user = await User.findOne({ where: { username } });
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ code: 401, message: '用户名或密码错误' });
    }

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET, { expiresIn: '7d' });
    res.json({ code: 200, data: { token, user: { id: user.id, username: user.username, nickname: user.nickname, avatar: user.avatar, role: user.role } } });
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, { attributes: ['id', 'username', 'nickname', 'avatar', 'role'] });
    res.json({ code: 200, data: user });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { nickname, avatar } = req.body;
    await User.update({ nickname, avatar }, { where: { id: req.user.id } });
    res.json({ code: 200, message: '更新成功' });
  } catch (err) {
    next(err);
  }
};
