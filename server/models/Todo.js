const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Todo = sequelize.define('Todo', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT },
  priority: { type: DataTypes.ENUM('high', 'medium', 'low'), defaultValue: 'medium' },
  status: { type: DataTypes.ENUM('todo', 'doing', 'done'), defaultValue: 'todo' },
  category: { type: DataTypes.STRING(20), defaultValue: 'personal' },
  deadline: { type: DataTypes.DATE },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  completed_at: { type: DataTypes.DATE },
}, { tableName: 'todos' });

module.exports = Todo;
