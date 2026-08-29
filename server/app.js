require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { sequelize } = require('./models');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// 路由
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/courses',  require('./routes/course'));
app.use('/api/todos',    require('./routes/todo'));
app.use('/api/grades',   require('./routes/grade'));
app.use('/api/expenses', require('./routes/expense'));
app.use('/api/notes',    require('./routes/note'));

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ code: 200, message: 'Server is running' });
});

// 全局错误处理
app.use(errorHandler);

// 启动
const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');
    // 开发环境自动同步表结构（生产环境请用 migration）
    // await sequelize.sync({ alter: true });
    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('启动失败:', err);
    process.exit(1);
  }
}

start();
