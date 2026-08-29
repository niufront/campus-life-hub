const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Grade = sequelize.define('Grade', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  semester_id: { type: DataTypes.INTEGER, allowNull: false },
  course_name: { type: DataTypes.STRING(50), allowNull: false },
  credit: { type: DataTypes.DECIMAL(3, 1), allowNull: false },
  score: { type: DataTypes.DECIMAL(5, 1) },
  grade_level: { type: DataTypes.ENUM('A+','A','A-','B+','B','B-','C+','C','C-','D','F') },
  gpa_points: { type: DataTypes.DECIMAL(3, 1) },
  remark: { type: DataTypes.STRING(200), defaultValue: '' },
}, { tableName: 'grades' });

module.exports = Grade;
