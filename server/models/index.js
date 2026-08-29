const sequelize = require('../config/database');
const User      = require('./User');
const Semester  = require('./Semester');
const Course    = require('./Course');
const Todo      = require('./Todo');
const Grade     = require('./Grade');
const Expense   = require('./Expense');
const Budget    = require('./Budget');
const NoteFolder = require('./NoteFolder');
const Note      = require('./Note');
const PomodoroLog = require('./PomodoroLog');

// ========== 关联关系 ==========

// User -> Semester (一对多)
User.hasMany(Semester, { foreignKey: 'user_id' });
Semester.belongsTo(User, { foreignKey: 'user_id' });

// User -> Course (一对多), Semester -> Course (一对多)
User.hasMany(Course, { foreignKey: 'user_id' });
Course.belongsTo(User, { foreignKey: 'user_id' });
Semester.hasMany(Course, { foreignKey: 'semester_id' });
Course.belongsTo(Semester, { foreignKey: 'semester_id' });

// User -> Todo (一对多)
User.hasMany(Todo, { foreignKey: 'user_id' });
Todo.belongsTo(User, { foreignKey: 'user_id' });

// User -> Grade (一对多), Semester -> Grade (一对多)
User.hasMany(Grade, { foreignKey: 'user_id' });
Grade.belongsTo(User, { foreignKey: 'user_id' });
Semester.hasMany(Grade, { foreignKey: 'semester_id' });
Grade.belongsTo(Semester, { foreignKey: 'semester_id' });

// User -> Expense (一对多)
User.hasMany(Expense, { foreignKey: 'user_id' });
Expense.belongsTo(User, { foreignKey: 'user_id' });

// User -> Budget (一对多)
User.hasMany(Budget, { foreignKey: 'user_id' });
Budget.belongsTo(User, { foreignKey: 'user_id' });

// User -> NoteFolder (一对多), NoteFolder 自引用
User.hasMany(NoteFolder, { foreignKey: 'user_id' });
NoteFolder.belongsTo(User, { foreignKey: 'user_id' });
NoteFolder.hasMany(NoteFolder, { as: 'children', foreignKey: 'parent_id' });
NoteFolder.belongsTo(NoteFolder, { as: 'parent', foreignKey: 'parent_id' });

// User -> Note (一对多), NoteFolder -> Note (一对多)
User.hasMany(Note, { foreignKey: 'user_id' });
Note.belongsTo(User, { foreignKey: 'user_id' });
NoteFolder.hasMany(Note, { foreignKey: 'folder_id' });
Note.belongsTo(NoteFolder, { foreignKey: 'folder_id' });

// User -> PomodoroLog (一对多), Todo -> PomodoroLog (一对多)
User.hasMany(PomodoroLog, { foreignKey: 'user_id' });
PomodoroLog.belongsTo(User, { foreignKey: 'user_id' });
Todo.hasMany(PomodoroLog, { foreignKey: 'todo_id' });
PomodoroLog.belongsTo(Todo, { foreignKey: 'todo_id' });

module.exports = {
  sequelize,
  User,
  Semester,
  Course,
  Todo,
  Grade,
  Expense,
  Budget,
  NoteFolder,
  Note,
  PomodoroLog,
};
