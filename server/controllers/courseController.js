const { Course, Semester } = require('../models');

exports.list = async (req, res, next) => {
  try {
    const { semester_id } = req.query;
    const where = { user_id: req.user.id };
    if (semester_id) where.semester_id = semester_id;

    const courses = await Course.findAll({ where, order: [['day_of_week', 'ASC'], ['start_period', 'ASC']] });
    res.json({ code: 200, data: courses });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const course = await Course.create({ ...req.body, user_id: req.user.id });
    res.json({ code: 200, data: course });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Course.update(req.body, { where: { id, user_id: req.user.id } });
    const course = await Course.findByPk(id);
    res.json({ code: 200, data: course });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await Course.destroy({ where: { id: req.params.id, user_id: req.user.id } });
    res.json({ code: 200, message: '删除成功' });
  } catch (err) {
    next(err);
  }
};

exports.removeAll = async (req, res, next) => {
  try {
    const { semester_id } = req.query;
    const where = { user_id: req.user.id };
    if (semester_id) where.semester_id = semester_id;
    const count = await Course.destroy({ where });
    res.json({ code: 200, message: `已删除 ${count} 条课程` });
  } catch (err) {
    next(err);
  }
};

// ========== 学期管理 ==========

exports.listSemesters = async (req, res, next) => {
  try {
    const semesters = await Semester.findAll({ where: { user_id: req.user.id }, order: [['start_date', 'DESC']] });
    res.json({ code: 200, data: semesters });
  } catch (err) {
    next(err);
  }
};

exports.createSemester = async (req, res, next) => {
  try {
    const semester = await Semester.create({ ...req.body, user_id: req.user.id });
    res.json({ code: 200, data: semester });
  } catch (err) {
    next(err);
  }
};
