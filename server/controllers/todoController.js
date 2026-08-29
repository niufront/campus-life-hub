const { Todo, Op } = require('../models').sequelize ? require('../models') : {};
const models = require('../models');
const TodoModel = models.Todo;

exports.list = async (req, res, next) => {
  try {
    const { status, category } = req.query;
    const where = { user_id: req.user.id };
    if (status) where.status = status;
    if (category) where.category = category;

    const todos = await TodoModel.findAll({ where, order: [['sort_order', 'ASC'], ['created_at', 'DESC']] });
    res.json({ code: 200, data: todos });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const todo = await TodoModel.create({ ...req.body, user_id: req.user.id });
    res.json({ code: 200, data: todo });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    if (updateData.status === 'done' && !updateData.completed_at) {
      updateData.completed_at = new Date();
    }
    await TodoModel.update(updateData, { where: { id, user_id: req.user.id } });
    const todo = await TodoModel.findByPk(id);
    res.json({ code: 200, data: todo });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await TodoModel.destroy({ where: { id: req.params.id, user_id: req.user.id } });
    res.json({ code: 200, message: '删除成功' });
  } catch (err) {
    next(err);
  }
};

exports.removeAll = async (req, res, next) => {
  try {
    const count = await TodoModel.destroy({ where: { user_id: req.user.id } });
    res.json({ code: 200, message: `已删除 ${count} 条待办` });
  } catch (err) {
    next(err);
  }
};

exports.reorder = async (req, res, next) => {
  try {
    const { items } = req.body; // [{ id, sort_order }]
    for (const item of items) {
      await TodoModel.update({ sort_order: item.sort_order }, { where: { id: item.id, user_id: req.user.id } });
    }
    res.json({ code: 200, message: '排序更新成功' });
  } catch (err) {
    next(err);
  }
};
