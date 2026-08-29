const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Course = sequelize.define('Course', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  semester_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(50), allowNull: false },
  teacher: { type: DataTypes.STRING(30), defaultValue: '' },
  classroom: { type: DataTypes.STRING(30), defaultValue: '' },
  day_of_week: { type: DataTypes.TINYINT, allowNull: false },
  start_period: { type: DataTypes.TINYINT, allowNull: false },
  end_period: { type: DataTypes.TINYINT, allowNull: false },
  color: { type: DataTypes.STRING(20), defaultValue: '#409EFF' },
  week_start: { type: DataTypes.INTEGER, allowNull: false },
  week_end: { type: DataTypes.INTEGER, allowNull: false },
  week_type: { type: DataTypes.ENUM('all', 'odd', 'even'), defaultValue: 'all' },
}, { tableName: 'courses' });

module.exports = Course;
