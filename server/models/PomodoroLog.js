const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PomodoroLog = sequelize.define('PomodoroLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  todo_id: { type: DataTypes.INTEGER },
  duration: { type: DataTypes.INTEGER, allowNull: false },
  started_at: { type: DataTypes.DATE, allowNull: false },
  finished_at: { type: DataTypes.DATE, allowNull: false },
}, { tableName: 'pomodoro_logs' });

module.exports = PomodoroLog;
