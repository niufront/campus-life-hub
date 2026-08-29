const { Expense, Budget } = require('../models');
const { fn, col, literal } = require('sequelize');

exports.list = async (req, res, next) => {
  try {
    const { year_month, type } = req.query;
    const Op = require('sequelize').Op;
    const where = { user_id: req.user.id };
    if (year_month) {
      // 计算月份的起止日期
      const [y, m] = year_month.split('-').map(Number);
      const lastDay = new Date(y, m, 0).getDate();
      where.date = { [Op.and]: [{ [Op.gte]: `${year_month}-01` }, { [Op.lte]: `${year_month}-${String(lastDay).padStart(2,'0')}` }] };
    }
    if (type) where.type = type;

    const expenses = await Expense.findAll({ where, order: [['date', 'DESC'], ['created_at', 'DESC']] });
    res.json({ code: 200, data: expenses });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const expense = await Expense.create({ ...req.body, user_id: req.user.id });
    res.json({ code: 200, data: expense });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Expense.update(req.body, { where: { id, user_id: req.user.id } });
    const expense = await Expense.findByPk(id);
    res.json({ code: 200, data: expense });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await Expense.destroy({ where: { id: req.params.id, user_id: req.user.id } });
    res.json({ code: 200, message: '删除成功' });
  } catch (err) {
    next(err);
  }
};

exports.removeAll = async (req, res, next) => {
  try {
    const count = await Expense.destroy({ where: { user_id: req.user.id } });
    res.json({ code: 200, message: `已删除 ${count} 条记账记录` });
  } catch (err) {
    next(err);
  }
};

exports.getStats = async (req, res, next) => {
  try {
    const { year_month } = req.query;
    if (!year_month) return res.status(400).json({ code: 400, message: '请提供 year_month 参数' });

    const Op = require('sequelize').Op;
    const [y, m] = year_month.split('-').map(Number);
    const lastDay = new Date(y, m, 0).getDate();
    const where = { user_id: req.user.id, date: { [Op.and]: [{ [Op.gte]: `${year_month}-01` }, { [Op.lte]: `${year_month}-${String(lastDay).padStart(2,'0')}` }] } };

    // 各分类支出
    const byCategory = await Expense.findAll({
      where: { ...where, type: 'expense' },
      attributes: ['category', [fn('SUM', col('amount')), 'total']],
      group: ['category'],
    });

    // 每日支出趋势
    const daily = await Expense.findAll({
      where: { ...where, type: 'expense' },
      attributes: ['date', [fn('SUM', col('amount')), 'total']],
      group: ['date'],
      order: [['date', 'ASC']],
    });

    // 总收支
    const income = await Expense.sum('amount', { where: { ...where, type: 'income' } }) || 0;
    const expense = await Expense.sum('amount', { where: { ...where, type: 'expense' } }) || 0;

    // 预算
    const budget = await Budget.findOne({ where: { user_id: req.user.id, year_month } });
    const budgetAmount = budget ? parseFloat(budget.amount) : 0;

    res.json({
      code: 200,
      data: {
        income,
        expense,
        balance: income - expense,
        budget: budgetAmount,
        budgetRemaining: budgetAmount - expense,
        byCategory,
        daily,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.setBudget = async (req, res, next) => {
  try {
    const { year_month, amount } = req.body;
    const [budget] = await Budget.findOrCreate({
      where: { user_id: req.user.id, year_month },
      defaults: { amount },
    });
    if (budget.amount !== amount) {
      await budget.update({ amount });
    }
    res.json({ code: 200, data: budget });
  } catch (err) {
    next(err);
  }
};
