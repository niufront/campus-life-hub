-- ============================================================
-- Campus Life Hub - 数据库建表脚本
-- MySQL 8.x / MariaDB (XAMPP)
-- ============================================================

CREATE DATABASE IF NOT EXISTS campus_life_hub
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE campus_life_hub;

-- 用户表
CREATE TABLE users (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  username      VARCHAR(30)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  nickname      VARCHAR(30)  DEFAULT '',
  avatar        VARCHAR(255) DEFAULT '',
  role          ENUM('admin', 'user') DEFAULT 'user',
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 学期表
CREATE TABLE semesters (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  user_id    INT          NOT NULL,
  name       VARCHAR(30)  NOT NULL,
  start_date DATE         NOT NULL,
  end_date   DATE         NOT NULL,
  is_current TINYINT(1)   DEFAULT 0,
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 课程表
CREATE TABLE courses (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  user_id      INT          NOT NULL,
  semester_id  INT          NOT NULL,
  name         VARCHAR(50)  NOT NULL,
  teacher      VARCHAR(30)  DEFAULT '',
  classroom    VARCHAR(30)  DEFAULT '',
  day_of_week  TINYINT      NOT NULL COMMENT '1=周一 ... 7=周日',
  start_period TINYINT      NOT NULL COMMENT '开始节次 1~12',
  end_period   TINYINT      NOT NULL COMMENT '结束节次 1~12',
  color        VARCHAR(20)  DEFAULT '#409EFF',
  week_start   INT          NOT NULL COMMENT '起始周',
  week_end     INT          NOT NULL COMMENT '结束周',
  week_type    ENUM('all', 'odd', 'even') DEFAULT 'all',
  created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (semester_id) REFERENCES semesters(id) ON DELETE CASCADE
);

-- 待办任务表
CREATE TABLE todos (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  user_id      INT          NOT NULL,
  title        VARCHAR(100) NOT NULL,
  description  TEXT,
  priority     ENUM('high', 'medium', 'low') DEFAULT 'medium',
  status       ENUM('todo', 'doing', 'done') DEFAULT 'todo',
  category     VARCHAR(20)  DEFAULT 'personal',
  deadline     DATETIME,
  sort_order   INT          DEFAULT 0,
  created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  completed_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_status (user_id, status),
  INDEX idx_deadline (deadline)
);

-- 成绩表
CREATE TABLE grades (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  user_id     INT          NOT NULL,
  semester_id INT          NOT NULL,
  course_name VARCHAR(50)  NOT NULL,
  credit      DECIMAL(3,1) NOT NULL COMMENT '学分',
  score       DECIMAL(5,1) DEFAULT NULL COMMENT '百分制成绩',
  grade_level ENUM('A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F') DEFAULT NULL,
  gpa_points  DECIMAL(3,1) DEFAULT NULL COMMENT '绩点',
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (semester_id) REFERENCES semesters(id) ON DELETE CASCADE
);

-- 记账表
CREATE TABLE expenses (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  user_id     INT            NOT NULL,
  type        ENUM('income', 'expense') DEFAULT 'expense',
  amount      DECIMAL(10,2)  NOT NULL,
  category    VARCHAR(20)    NOT NULL COMMENT '分类：餐饮/交通/购物/娱乐/学习/其他',
  note        VARCHAR(100)   DEFAULT '',
  date        DATE           NOT NULL,
  created_at  DATETIME       DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, date)
);

-- 月度预算表
CREATE TABLE budgets (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  user_id     INT            NOT NULL,
  `year_month` VARCHAR(7)     NOT NULL COMMENT '格式 2026-03',
  amount      DECIMAL(10,2)  NOT NULL,
  created_at  DATETIME       DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_month (user_id, `year_month`),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 笔记文件夹表
CREATE TABLE note_folders (
  id        INT PRIMARY KEY AUTO_INCREMENT,
  user_id   INT         NOT NULL,
  name      VARCHAR(50) NOT NULL,
  parent_id INT         DEFAULT NULL,
  created_at DATETIME   DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME   DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES note_folders(id) ON DELETE SET NULL
);

-- 笔记表
CREATE TABLE notes (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  user_id     INT          NOT NULL,
  folder_id   INT          DEFAULT NULL,
  title       VARCHAR(100) NOT NULL,
  content     MEDIUMTEXT,
  tags        VARCHAR(255) DEFAULT '' COMMENT '逗号分隔的标签',
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (folder_id) REFERENCES note_folders(id) ON DELETE SET NULL,
  INDEX idx_user_folder (user_id, folder_id)
);

-- 番茄钟记录表
CREATE TABLE pomodoro_logs (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  user_id     INT          NOT NULL,
  todo_id     INT          DEFAULT NULL COMMENT '关联的待办任务',
  duration    INT          NOT NULL COMMENT '专注时长(分钟)',
  started_at  DATETIME     NOT NULL,
  finished_at DATETIME     NOT NULL,
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (todo_id) REFERENCES todos(id) ON DELETE SET NULL,
  INDEX idx_user_time (user_id, started_at)
);
