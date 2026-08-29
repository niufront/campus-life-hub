const { Note, NoteFolder } = require('../models');
const { Op } = require('sequelize');

// ========== 文件夹 ==========

exports.listFolders = async (req, res, next) => {
  try {
    const folders = await NoteFolder.findAll({
      where: { user_id: req.user.id },
      order: [['name', 'ASC']],
    });
    res.json({ code: 200, data: folders });
  } catch (err) {
    next(err);
  }
};

exports.createFolder = async (req, res, next) => {
  try {
    const folder = await NoteFolder.create({ ...req.body, user_id: req.user.id });
    res.json({ code: 200, data: folder });
  } catch (err) {
    next(err);
  }
};

exports.updateFolder = async (req, res, next) => {
  try {
    await NoteFolder.update(req.body, { where: { id: req.params.id, user_id: req.user.id } });
    const folder = await NoteFolder.findByPk(req.params.id);
    res.json({ code: 200, data: folder });
  } catch (err) {
    next(err);
  }
};

exports.removeFolder = async (req, res, next) => {
  try {
    // 将该文件夹下的笔记移到无文件夹
    await Note.update({ folder_id: null }, { where: { folder_id: req.params.id, user_id: req.user.id } });
    await NoteFolder.destroy({ where: { id: req.params.id, user_id: req.user.id } });
    res.json({ code: 200, message: '删除成功' });
  } catch (err) {
    next(err);
  }
};

// ========== 笔记 ==========

exports.list = async (req, res, next) => {
  try {
    const { folder_id, keyword, tag } = req.query;
    const where = { user_id: req.user.id };
    if (folder_id) where.folder_id = folder_id;
    if (keyword) {
      where[Op.or] = [
        { title: { [Op.like]: `%${keyword}%` } },
        { content: { [Op.like]: `%${keyword}%` } },
      ];
    }
    if (tag) {
      where.tags = { [Op.like]: `%${tag}%` };
    }

    const notes = await Note.findAll({ where, order: [['updated_at', 'DESC']] });
    res.json({ code: 200, data: notes });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const note = await Note.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!note) return res.status(404).json({ code: 404, message: '笔记不存在' });
    res.json({ code: 200, data: note });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const note = await Note.create({ ...req.body, user_id: req.user.id });
    res.json({ code: 200, data: note });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    await Note.update(req.body, { where: { id: req.params.id, user_id: req.user.id } });
    const note = await Note.findByPk(req.params.id);
    res.json({ code: 200, data: note });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await Note.destroy({ where: { id: req.params.id, user_id: req.user.id } });
    res.json({ code: 200, message: '删除成功' });
  } catch (err) {
    next(err);
  }
};

exports.removeAll = async (req, res, next) => {
  try {
    const count = await Note.destroy({ where: { user_id: req.user.id } });
    res.json({ code: 200, message: `已删除 ${count} 条笔记` });
  } catch (err) {
    next(err);
  }
};
