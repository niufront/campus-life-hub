const { Grade, Semester } = require('../models');
const { fn, col } = require('sequelize');

exports.list = async (req, res, next) => {
  try {
    const { semester_id } = req.query;
    const where = { user_id: req.user.id };
    if (semester_id) where.semester_id = semester_id;

    const grades = await Grade.findAll({ where, order: [['semester_id', 'DESC'], ['created_at', 'ASC']] });
    res.json({ code: 200, data: grades });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { score } = req.body;
    // 自动计算绩点
    const gpa_points = scoreToGpa(score);
    const grade = await Grade.create({ ...req.body, gpa_points, user_id: req.user.id });
    res.json({ code: 200, data: grade });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    if (updateData.score !== undefined) {
      updateData.gpa_points = scoreToGpa(updateData.score);
    }
    await Grade.update(updateData, { where: { id, user_id: req.user.id } });
    const grade = await Grade.findByPk(id);
    res.json({ code: 200, data: grade });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await Grade.destroy({ where: { id: req.params.id, user_id: req.user.id } });
    res.json({ code: 200, message: '删除成功' });
  } catch (err) {
    next(err);
  }
};

exports.removeAll = async (req, res, next) => {
  try {
    const count = await Grade.destroy({ where: { user_id: req.user.id } });
    res.json({ code: 200, message: `已删除 ${count} 条成绩` });
  } catch (err) {
    next(err);
  }
};

exports.getGpaSummary = async (req, res, next) => {
  try {
    const grades = await Grade.findAll({ where: { user_id: req.user.id } });

    // 按学期分组
    const bySemester = {};
    grades.forEach(g => {
      const sid = g.semester_id;
      if (!bySemester[sid]) bySemester[sid] = [];
      bySemester[sid].push(g);
    });

    const summary = {};
    for (const [sid, list] of Object.entries(bySemester)) {
      let totalPoints = 0, totalCredits = 0;
      list.forEach(g => {
        const gp = parseFloat(g.gpa_points) || 0;
        const cr = parseFloat(g.credit) || 0;
        totalPoints += gp * cr;
        totalCredits += cr;
      });
      summary[sid] = totalCredits ? (totalPoints / totalCredits).toFixed(2) : '0.00';
    }

    // 累计 GPA
    let allPoints = 0, allCredits = 0;
    grades.forEach(g => {
      allPoints += (parseFloat(g.gpa_points) || 0) * (parseFloat(g.credit) || 0);
      allCredits += parseFloat(g.credit) || 0;
    });
    const cumulative = allCredits ? (allPoints / allCredits).toFixed(2) : '0.00';

    res.json({ code: 200, data: { bySemester: summary, cumulative } });
  } catch (err) {
    next(err);
  }
};

// 百分制 → 4.0 绩点
function scoreToGpa(score) {
  const s = parseFloat(score);
  if (s >= 90) return 4.0;
  if (s >= 85) return 3.7;
  if (s >= 82) return 3.3;
  if (s >= 78) return 3.0;
  if (s >= 75) return 2.7;
  if (s >= 72) return 2.3;
  if (s >= 68) return 2.0;
  if (s >= 64) return 1.5;
  if (s >= 60) return 1.0;
  return 0;
}
