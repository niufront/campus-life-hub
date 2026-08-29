const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const NoteFolder = sequelize.define('NoteFolder', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(50), allowNull: false },
  parent_id: { type: DataTypes.INTEGER },
}, { tableName: 'note_folders' });

module.exports = NoteFolder;
