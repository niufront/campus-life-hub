const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Note = sequelize.define('Note', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  folder_id: { type: DataTypes.INTEGER },
  title: { type: DataTypes.STRING(100), allowNull: false },
  content: { type: DataTypes.TEXT('medium') },
  tags: { type: DataTypes.STRING(255), defaultValue: '' },
}, { tableName: 'notes' });

module.exports = Note;
