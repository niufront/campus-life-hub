const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  username: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  nickname: { type: DataTypes.STRING(30), defaultValue: '' },
  avatar: { type: DataTypes.STRING(255), defaultValue: '' },
  role: { type: DataTypes.ENUM('admin', 'user'), defaultValue: 'user' },
}, { tableName: 'users' });

module.exports = User;
