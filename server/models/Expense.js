const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Expense = sequelize.define('Expense', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  type: { type: DataTypes.ENUM('income', 'expense'), defaultValue: 'expense' },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  category: { type: DataTypes.STRING(20), allowNull: false },
  note: { type: DataTypes.STRING(100), defaultValue: '' },
  date: { type: DataTypes.DATEONLY, allowNull: false },
}, { tableName: 'expenses' });

module.exports = Expense;
