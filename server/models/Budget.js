const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Budget = sequelize.define('Budget', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  year_month: { type: DataTypes.STRING(7), allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
}, { tableName: 'budgets' });

module.exports = Budget;
