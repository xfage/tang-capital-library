<!--
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-->

# 数据库文档（24001010303-tangyibin-database.md）

> 说明：本文件按执行顺序记录建库、建表与测试数据，仅凭本文件即可在新机器上完整重建数据库。
> 连接凭据存放在 `backend/.env`（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），不在文档中记录。
> 也可直接执行 `node backend/tools/tang_init_db.js`，该脚本会自动读取 `backend/sql/tang_init.sql` 完成重建。

## 一、数据库概览

| 表名 | 说明 | 测试数据量 |
| --- | --- | --- |
| `tang_category` | 内容分类（活动 / 馆藏两类） | 11 |
| `tang_activity` | 活动讲座 | 10 |
| `tang_book` | 馆藏图书 | 12 |
| `tang_user` | 用户（admin / editor / user） | 8 |
| `tang_favorite` | 收藏（用户 + 内容） | 8 |
| `tang_comment` | 评论（待审 / 通过 / 拒绝） | 8 |
| `tang_admin_log` | 后台操作日志 | 8 |

- 字符集统一 `utf8mb4`，引擎 InnoDB，均含主键与必要索引。
- 账号说明：`admin` / `editor` / `reader` 等演示账号密码均为 `123456`（bcrypt 加密存储）。

## 二、完整建库脚本（按执行顺序）

```sql
-- 姓名：【唐翊斌】 | 学号：【24001010303】 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-- 首都图书馆（模仿）数据库初始化脚本
-- 执行方式：node backend/tools/tang_init_db.js
-- 说明：本脚本可重复执行，会先删除旧表再重建，并写入测试数据

CREATE DATABASE IF NOT EXISTS `tang_capital_library`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE `tang_capital_library`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `tang_admin_log`;
DROP TABLE IF EXISTS `tang_comment`;
DROP TABLE IF EXISTS `tang_favorite`;
DROP TABLE IF EXISTS `tang_book`;
DROP TABLE IF EXISTS `tang_activity`;
DROP TABLE IF EXISTS `tang_user`;
DROP TABLE IF EXISTS `tang_category`;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. 分类表
CREATE TABLE `tang_category` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  `name` VARCHAR(50) NOT NULL COMMENT '分类名称',
  `type` ENUM('activity','book') NOT NULL DEFAULT 'activity' COMMENT '分类类型：activity 活动，book 馆藏',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值，越小越靠前',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 启用，0 停用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_type_sort` (`type`, `sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='内容分类表';

-- 2. 活动表
CREATE TABLE `tang_activity` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '活动主键',
  `category_id` INT UNSIGNED NOT NULL COMMENT '所属分类',
  `title` VARCHAR(120) NOT NULL COMMENT '活动标题',
  `cover` VARCHAR(200) NOT NULL DEFAULT '' COMMENT '封面图（本地路径）',
  `summary` VARCHAR(300) NOT NULL DEFAULT '' COMMENT '列表摘要',
  `content` TEXT NOT NULL COMMENT '活动详情正文',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME DEFAULT NULL COMMENT '结束时间',
  `location` VARCHAR(120) NOT NULL DEFAULT '' COMMENT '活动地点',
  `views` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 已发布，0 草稿',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category_id`),
  KEY `idx_status_start` (`status`, `start_time`),
  CONSTRAINT `fk_activity_category` FOREIGN KEY (`category_id`) REFERENCES `tang_category` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动讲座表';

-- 3. 馆藏表
CREATE TABLE `tang_book` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '馆藏主键',
  `category_id` INT UNSIGNED NOT NULL COMMENT '所属分类',
  `title` VARCHAR(120) NOT NULL COMMENT '书名',
  `author` VARCHAR(80) NOT NULL DEFAULT '' COMMENT '作者',
  `publisher` VARCHAR(100) NOT NULL DEFAULT '' COMMENT '出版社',
  `isbn` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'ISBN',
  `cover` VARCHAR(200) NOT NULL DEFAULT '' COMMENT '封面图（本地路径）',
  `summary` VARCHAR(300) NOT NULL DEFAULT '' COMMENT '内容简介（列表用）',
  `content` TEXT NOT NULL COMMENT '详细介绍（详情用）',
  `location` VARCHAR(120) NOT NULL DEFAULT '' COMMENT '馆藏位置',
  `available` TINYINT NOT NULL DEFAULT 1 COMMENT '是否可借：1 可借，0 已借出',
  `views` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 上架，0 下架',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category_id`),
  KEY `idx_status_views` (`status`, `views`),
  CONSTRAINT `fk_book_category` FOREIGN KEY (`category_id`) REFERENCES `tang_category` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='馆藏图书表';

-- 4. 用户表
CREATE TABLE `tang_user` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  `username` VARCHAR(50) NOT NULL COMMENT '登录用户名',
  `password` VARCHAR(100) NOT NULL COMMENT 'bcrypt 加密后的密码',
  `nickname` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '昵称',
  `email` VARCHAR(100) NOT NULL DEFAULT '' COMMENT '邮箱',
  `phone` VARCHAR(20) NOT NULL DEFAULT '' COMMENT '手机号',
  `avatar` VARCHAR(200) NOT NULL DEFAULT '' COMMENT '头像路径',
  `role` ENUM('admin','editor','user') NOT NULL DEFAULT 'user' COMMENT '角色',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 正常，0 禁用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 5. 收藏表
CREATE TABLE `tang_favorite` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户',
  `target_type` ENUM('activity','book') NOT NULL COMMENT '收藏对象类型',
  `target_id` INT UNSIGNED NOT NULL COMMENT '收藏对象 id',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_target` (`user_id`, `target_type`, `target_id`),
  CONSTRAINT `fk_favorite_user` FOREIGN KEY (`user_id`) REFERENCES `tang_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- 6. 评论表
CREATE TABLE `tang_comment` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评论主键',
  `user_id` INT UNSIGNED NOT NULL COMMENT '评论用户',
  `target_type` ENUM('activity','book') NOT NULL COMMENT '评论对象类型',
  `target_id` INT UNSIGNED NOT NULL COMMENT '评论对象 id',
  `content` VARCHAR(500) NOT NULL COMMENT '评论内容',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态：0 待审核，1 已通过，2 已拒绝',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (`id`),
  KEY `idx_target_status` (`target_type`, `target_id`, `status`),
  CONSTRAINT `fk_comment_user` FOREIGN KEY (`user_id`) REFERENCES `tang_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表';

-- 7. 后台操作日志表
CREATE TABLE `tang_admin_log` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '日志主键',
  `user_id` INT UNSIGNED NOT NULL COMMENT '操作人 id',
  `username` VARCHAR(50) NOT NULL COMMENT '操作人用户名',
  `action` VARCHAR(50) NOT NULL COMMENT '动作，如 新增活动/修改馆藏',
  `target` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '操作对象类型',
  `detail` VARCHAR(300) NOT NULL DEFAULT '' COMMENT '操作详情',
  `ip` VARCHAR(60) NOT NULL DEFAULT '' COMMENT '来源 IP',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`id`),
  KEY `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台操作日志表';

-- ========== 测试数据 ==========

INSERT INTO `tang_category` (`id`, `name`, `type`, `sort`, `status`) VALUES
(1, '讲座论坛', 'activity', 10, 1),
(2, '展览展示', 'activity', 20, 1),
(3, '少儿活动', 'activity', 30, 1),
(4, '阅读推广', 'activity', 40, 1),
(5, '公益培训', 'activity', 50, 1),
(6, '艺术演出', 'activity', 60, 1),
(11, '文学小说', 'book', 10, 1),
(12, '历史文化', 'book', 20, 1),
(13, '科学技术', 'book', 30, 1),
(14, '少儿读物', 'book', 40, 1),
(15, '艺术设计', 'book', 50, 1);

INSERT INTO `tang_user` (`id`, `username`, `password`, `nickname`, `email`, `phone`, `avatar`, `role`, `status`) VALUES
(1, 'admin', '$2b$10$9YYs.tiKdEpH5qxsVc0RlOPIMnGXA7HwOdmTF6FwH2LlgR2I6EjiC', '系统管理员', 'admin@tanglib.cn', '13800000001', '', 'admin', 1),
(2, 'editor', '$2b$10$oWRTQinF7tJMj5obDWOCt.0.v/HDVbJ1qu/JOTFTJ4Vz8ECjkwbxW', '内容编辑', 'editor@tanglib.cn', '13800000002', '', 'editor', 1),
(3, 'reader', '$2b$10$z1.UtJqo24YOpGduU8aZe.Q8sPVgBVCw.2OF7l1T7aqR8jtPwgz5a', '爱读书的小唐', 'reader@tanglib.cn', '13800000003', '', 'user', 1),
(4, 'wangshu', '$2b$10$En/.tNgrRpqIvicc8m.1uOzvtvhlto4Zx8CDHfVrB7/QS0kHNDlbe', '书虫小王', 'wang@tanglib.cn', '13800000004', '', 'user', 1),
(5, 'limei', '$2b$10$En/.tNgrRpqIvicc8m.1uOzvtvhlto4Zx8CDHfVrB7/QS0kHNDlbe', '李梅', 'limei@tanglib.cn', '13800000005', '', 'user', 1),
(6, 'zhaoyun', '$2b$10$En/.tNgrRpqIvicc8m.1uOzvtvhlto4Zx8CDHfVrB7/QS0kHNDlbe', '赵云', 'zhaoyun@tanglib.cn', '13800000006', '', 'user', 1),
(7, 'chenxi', '$2b$10$En/.tNgrRpqIvicc8m.1uOzvtvhlto4Zx8CDHfVrB7/QS0kHNDlbe', '晨曦', 'chenxi@tanglib.cn', '13800000007', '', 'user', 1),
(8, 'sunlei', '$2b$10$En/.tNgrRpqIvicc8m.1uOzvtvhlto4Zx8CDHfVrB7/QS0kHNDlbe', '孙磊', 'sunlei@tanglib.cn', '13800000008', '', 'user', 1);

INSERT INTO `tang_activity` (`id`, `category_id`, `title`, `cover`, `summary`, `content`, `start_time`, `end_time`, `location`, `views`, `status`, `created_at`) VALUES
(1, 1, '京韵书香：北京中轴线的历史文脉', 'images/tang_cover_lecture.svg', '从永定门到钟鼓楼，一条中轴线串起北京城七百年的营造智慧。本期讲座邀请古都研究者，结合馆藏舆图与老照片，讲述中轴线背后的城市故事。', '北京中轴线全长约 7.8 公里，是世界上现存最长、保存最完整的古代城市轴线之一。\n\n本期“京韵书香”系列讲座将围绕三个问题展开：中轴线是如何形成的？它承载了怎样的礼制与生活？今天我们如何理解与保护它？\n\n主讲人将带来馆藏《京城全图》的数字化影像，并现场演示如何通过首都图书馆古籍数据库检索相关史料。讲座结束后设有 20 分钟互动问答，欢迎携带自己的老照片前来交流。\n\n适合人群：对北京历史文化感兴趣的成年读者。参与方式：凭读者卡免费入场，座位有限，建议提前 15 分钟到场。', '2026-12-05 14:00:00', '2026-12-05 16:00:00', '首图报告厅（一层东侧）', 326, 1, '2026-11-27 10:20:00'),
(2, 2, '数字阅读体验展：从竹简到电子书', 'images/tang_cover_exhibition.svg', '一次跨越两千年的阅读媒介之旅。展览以实物、互动屏与馆藏文献相结合，呈现书写与阅读方式的演变。', '展览分为“书写之源”“雕版与活字”“铅与火”“比特与屏幕”四个单元，展出馆藏古籍影印本、民国书刊与现代电子阅读设备。\n\n现场设置三处互动体验：竹简编连、活字排版、电子墨水屏阅读。观众可在志愿者指导下完成一枚属于自己的“活字印”。\n\n展期：2026 年 12 月 6 日至 12 月 20 日，每日 9:00—17:00（周一闭馆）。团体参观请提前三个工作日预约。', '2026-12-06 09:00:00', '2026-12-20 17:00:00', '一层展览厅', 512, 1, '2026-11-28 09:10:00'),
(3, 3, '少儿绘本剧场《小种子旅行记》', 'images/tang_cover_kids.svg', '用绘本、音乐与手偶讲述一颗小种子的四季旅程，适合 4—8 岁儿童与家长共同参与。', '本次活动由馆员姐姐带领小朋友共读绘本《小种子旅行记》，通过手偶表演、律动游戏和手工拓印，让孩子在故事中认识四季与植物的生长。\n\n活动时长约 60 分钟，包含 20 分钟亲子手工环节。材料由图书馆免费提供，每位儿童限一名家长陪同。\n\n报名方式：少儿阅览区服务台现场报名，或通过本页面收藏活动后到馆确认。', '2026-12-07 10:00:00', '2026-12-07 11:00:00', '少儿阅览区故事屋', 198, 1, '2026-11-28 14:40:00'),
(4, 4, '“书香京城”全民阅读分享会', 'images/tang_cover_reading.svg', '八位来自不同行业的读者分享他们的年度之书，现场设置自由换书与阅读心愿墙。', '分享会邀请教师、程序员、社区工作者、退休医生等八位普通读者，每人用 8 分钟讲述一本书如何影响了自己的生活。\n\n现场设置“自由换书”区域，读者可携带一本九成新的图书与其他读者交换；阅读心愿墙将收集大家想读却暂时借不到的书目，作为馆藏采购参考。\n\n活动免费，凭读者卡入场，19:00 开始签到。', '2026-12-08 19:00:00', '2026-12-08 21:00:00', '二层多功能厅', 274, 1, '2026-11-29 11:05:00'),
(5, 5, '老年读者智能手机公益培训班', 'images/tang_cover_training.svg', '从字体放大、连接 Wi-Fi 到使用电子读者证，志愿者一对一教学，帮助老年读者跨越数字门槛。', '课程共四课时，内容包括：手机基础设置与字体放大、连接图书馆 Wi-Fi、注册与使用电子读者证、在手机上检索馆藏与续借图书。\n\n每期招收 20 位学员，配备 10 名志愿者进行一对一辅导。学员需自带智能手机，提前充好电。\n\n报名电话：010-6735 8123（工作日 9:00—17:00），或到一层总服务台登记。', '2026-12-09 09:30:00', '2026-12-09 11:30:00', '电子阅览室（二层西侧）', 143, 1, '2026-11-30 09:30:00'),
(6, 6, '古琴与诗词·冬夜雅集', 'images/tang_cover_music.svg', '古琴演奏与诗词吟诵交织的冬夜小集，曲目包括《流水》《平沙落雁》与《阳关三叠》。', '雅集以“雪”“月”“梅”三个意象串联，演奏《流水》《平沙落雁》《阳关三叠》等传统琴曲，并配以古典诗词吟诵。\n\n演出结束后设交流环节，观众可近距离了解古琴形制与减字谱。演出时长约 70 分钟，建议 8 岁以上观众参加。\n\n凭读者卡免费领票，演出前 30 分钟在一层服务台发放，先到先得。', '2026-12-12 19:30:00', '2026-12-12 20:40:00', '音乐厅（地下一层）', 389, 1, '2026-11-30 15:20:00'),
(7, 2, '“跟着古籍看北京”馆藏特展', 'images/tang_cover_exhibition.svg', '精选馆藏地方志、舆图与民国游记三十余种，以古籍视角呈现北京城市空间与水系的变迁。', '展览以“城”“水”“市”“人”四个篇章展开，展出《顺天府志》《宸垣识略》等馆藏文献的影印件与高清复制品。\n\n配合展览推出线上导览小程序（馆内扫码），提供 12 个重点展品的语音讲解与延伸阅读书目。\n\n展期：2026 年 12 月 15 日至 2027 年 1 月 15 日，三层古籍展厅，周一闭馆。', '2026-12-15 09:00:00', '2027-01-15 17:00:00', '三层古籍展厅', 233, 1, '2026-12-01 08:50:00'),
(8, 3, '亲子共读工作坊：一起读《城南旧事》', 'images/tang_cover_kids.svg', '以《城南旧事》为文本，带亲子家庭练习“预测—提问—联结”的阅读策略，适合 8—12 岁儿童。', '工作坊由阅读推广人带领，选取《城南旧事》中“惠安馆”“我们看海去”两个章节，示范如何在共读中提问、联结与复述。\n\n家长与孩子将分别完成一张“亲子阅读地图”，并在小组内分享。活动提供文本节选与阅读指导单。\n\n名额 15 组家庭，需提前报名。', '2026-12-13 10:30:00', '2026-12-13 12:00:00', '少儿阅览区活动室', 167, 1, '2026-12-01 13:10:00'),
(9, 5, '学术数据库使用技巧讲座', 'images/tang_cover_training.svg', '面向高校学生与研究人员，讲解 CNKI、万方与馆藏外文数据库的检索式构建与文献管理。', '讲座内容包括：如何拆解检索问题、构建布尔逻辑检索式、利用引文追溯找到关键文献、使用文献管理工具批量整理题录。\n\n现场演示馆藏数据库的远程访问方式，并解答读者在论文写作中的检索困惑。建议自带笔记本电脑。', '2026-12-16 15:00:00', '2026-12-16 16:30:00', '电子阅览室培训区', 121, 1, '2026-12-02 10:00:00'),
(10, 4, '新春楹联书写体验', 'images/tang_cover_reading.svg', '书法老师现场指导楹联书写，读者可带走自己写下的新春祝福，感受传统年俗与书法之美。', '活动提供红纸、毛笔与墨汁，由书法老师讲解楹联的对仗规则与常见格式，并示范楷书、隶书两种写法。\n\n每位读者可书写一副春联与一个“福”字。现场设置作品展示区，优秀作品将在馆内展出至春节。\n\n无需报名，材料用完即止。', '2026-12-20 14:00:00', '2026-12-20 16:30:00', '一层共享大厅', 96, 1, '2026-12-02 16:30:00');

INSERT INTO `tang_book` (`id`, `category_id`, `title`, `author`, `publisher`, `isbn`, `cover`, `summary`, `content`, `location`, `available`, `views`, `status`, `created_at`) VALUES
(1, 12, '北京城记', '王军', '生活·读书·新知三联书店', '9787108042156', 'images/tang_cover_book1.svg', '以城市考古的方式重新认识北京，从城墙、胡同到中轴线，讲述一座古都的营造与变迁。', '本书是记者王军继《城记》之后的又一城市研究作品。作者以大量档案、图纸与口述史料，梳理北京旧城在二十世纪的改造历程，讨论保护与发展的长期争论。\n\n全书配有百余幅历史地图与照片，适合对城市规划、建筑史与北京地方文化感兴趣的读者。\n\n馆藏复本 3 册，可外借 2 册。', '三层中文图书借阅区 A-12-03', 1, 421, 1, '2026-11-25 09:00:00'),
(2, 11, '红楼梦', '曹雪芹', '人民文学出版社', '9787020002207', 'images/tang_cover_book2.svg', '中国古典小说的巅峰之作，以贾府的盛衰为线索，写尽人情世态与青春幻灭。', '《红楼梦》以贾、史、王、薛四大家族的兴衰为背景，以宝黛爱情悲剧为主线，展现了封建社会末期广阔的生活图景。\n\n本版采用中国艺术研究院红楼梦研究所校注本，注释详尽，适合初次阅读的读者。\n\n馆藏复本 8 册，其中 5 册可外借。', '三层中文图书借阅区 B-03-11', 1, 962, 1, '2026-11-25 09:10:00'),
(3, 11, '平凡的世界', '路遥', '北京十月文艺出版社', '9787530216781', 'images/tang_cover_book3.svg', '以孙少安、孙少平兄弟为中心，书写普通人在时代变革中的奋斗与尊严。', '小说以 1975 年至 1985 年间中国城乡社会生活为背景，通过孙家兄弟不同的人生道路，展现了普通劳动者在改革浪潮中的精神世界。\n\n作品语言质朴，情感真挚，曾获第三届茅盾文学奖。\n\n馆藏复本 5 册，可外借 3 册。', '三层中文图书借阅区 B-05-02', 1, 738, 1, '2026-11-25 09:20:00'),
(4, 13, '万物简史', '比尔·布莱森', '接力出版社', '9787544831132', 'images/tang_cover_book4.svg', '用讲故事的方式串起宇宙、地球与生命的科学史，是理解现代科学的入门读物。', '从大爆炸到人类文明，作者以幽默而清晰的笔触讲述科学发现背后的争论与人物。书中涉及天文学、地质学、物理学与生物学，适合作为科学通识读本。\n\n馆藏复本 4 册，可外借 2 册。', '四层自然科学借阅区 C-02-08', 1, 356, 1, '2026-11-26 10:00:00'),
(5, 14, '小王子', '安托万·德·圣埃克苏佩里', '人民文学出版社', '9787020042494', 'images/tang_cover_book5.svg', '一位来自 B612 星球的小王子，用旅行与告别讲述爱、责任与成长。', '童话以飞行员与小王子在沙漠中的相遇展开，借小王子的星际旅行，讽刺成人世界的盲目与虚荣，也温柔地讨论驯养、责任与告别。\n\n本版为全彩插图本，适合亲子共读与小学生独立阅读。\n\n馆藏复本 6 册，可外借 4 册。', '二层少儿借阅区 D-01-05', 1, 687, 1, '2026-11-26 10:30:00'),
(6, 15, '中国古代建筑史', '梁思成', '百花文艺出版社', '9787530654316', 'images/tang_cover_book6.svg', '中国建筑史学的奠基之作，系统梳理从先秦到清代的建筑形制与技术演变。', '全书以朝代为主线，结合大量实测图与照片，分析宫殿、坛庙、寺观、民居的平面、结构与装饰特征。\n\n书中提出的“中国建筑之特征”与“文法”概念，至今仍是理解传统建筑的重要框架。\n\n馆藏复本 2 册，可外借 1 册。', '四层艺术借阅区 E-04-07', 1, 289, 1, '2026-11-27 09:40:00'),
(7, 12, '万历十五年', '黄仁宇', '生活·读书·新知三联书店', '9787108009821', 'images/tang_cover_book7.svg', '以 1587 年为切面，通过六个人物的命运，呈现明代制度的结构性困境。', '作者选取万历皇帝、张居正、申时行、海瑞、戚继光、李贽六个人物，从政治、财政、军事、思想多个层面剖析明代社会的运行逻辑。\n\n本书开创了“大历史观”的写作方式，是历史爱好者了解明史的经典入门书。\n\n馆藏复本 4 册，可外借 2 册。', '三层中文图书借阅区 A-08-06', 1, 505, 1, '2026-11-27 14:00:00'),
(8, 13, '时间简史', '史蒂芬·霍金', '湖南科学技术出版社', '9787535732309', 'images/tang_cover_book8.svg', '从宇宙起源到黑洞蒸发，用尽量少的公式讲述现代宇宙学的核心问题。', '本书讨论宇宙的起源与命运、空间与时间的本质、黑洞与量子引力等议题。霍金以通俗的语言解释复杂的物理概念，使普通读者也能进入宇宙学的大门。\n\n馆藏复本 5 册，可外借 3 册。', '四层自然科学借阅区 C-05-01', 0, 612, 1, '2026-11-28 09:00:00'),
(9, 14, '城南旧事', '林海音', '人民文学出版社', '9787020071457', 'images/tang_cover_book9.svg', '以小女孩英子的眼睛看老北京的胡同与人事，温柔而克制的童年回忆。', '小说由《惠安馆》《我们看海去》《兰姨娘》《驴打滚儿》《爸爸的花儿落了》五个短篇组成，以儿童视角呈现成人世界的悲欢。\n\n语言干净，情感含蓄，是中小学生课外阅读的常见推荐书目。\n\n馆藏复本 6 册，可外借 5 册。', '二层少儿借阅区 D-02-09', 1, 471, 1, '2026-11-28 11:20:00'),
(10, 15, '中国美术史', '洪再新', '中国美术学院出版社', '9787810830164', 'images/tang_cover_book10.svg', '从新石器彩陶到二十世纪中国画，梳理中国美术的门类、风格与社会语境。', '本书按时代与门类双线展开，涵盖绘画、雕塑、书法、工艺与建筑，配有三百余幅插图。\n\n作者注重将作品置于具体的历史与生活情境中解读，适合美术专业学生与艺术爱好者。\n\n馆藏复本 3 册，可外借 2 册。', '四层艺术借阅区 E-01-02', 1, 208, 1, '2026-11-29 10:10:00'),
(11, 11, '活着', '余华', '作家出版社', '9787506365437', 'images/tang_cover_book11.svg', '福贵的一生历经苦难，却以最朴素的方式诠释了“活着”本身的力量。', '小说讲述了地主少爷福贵从家道中落到亲人相继离世的一生。作者用冷静克制的叙述，呈现个体在时代洪流中的承受与坚韧。\n\n本书已被译成多种语言，是中国当代文学的重要作品。\n\n馆藏复本 7 册，可外借 5 册。', '三层中文图书借阅区 B-02-04', 1, 823, 1, '2026-11-29 15:00:00'),
(12, 12, '北京古地图集', '首都图书馆 编', '文津出版社', '9787805547213', 'images/tang_cover_book12.svg', '汇集元明清至民国时期北京古地图六十余幅，直观呈现城市空间的历史层积。', '图集收录首都图书馆藏北京古地图六十余幅，包括城池图、衙署图、园林图与水系图，每幅均附释文与考订。\n\n读者可据此对照今日北京街道，观察城墙、河道与宫苑的位置变化。\n\n本馆参考工具书，仅限馆内阅览。', '三层地方文献阅览室 F-01-01', 0, 176, 1, '2026-12-01 09:20:00');

INSERT INTO `tang_favorite` (`user_id`, `target_type`, `target_id`, `created_at`) VALUES
(3, 'activity', 1, '2026-11-30 10:00:00'),
(3, 'activity', 6, '2026-11-30 10:05:00'),
(3, 'book', 2, '2026-11-30 10:10:00'),
(3, 'book', 11, '2026-11-30 10:12:00'),
(4, 'book', 1, '2026-12-01 09:00:00'),
(4, 'activity', 7, '2026-12-01 09:05:00'),
(5, 'book', 5, '2026-12-01 14:00:00'),
(6, 'activity', 4, '2026-12-02 09:30:00');

INSERT INTO `tang_comment` (`user_id`, `target_type`, `target_id`, `content`, `status`, `created_at`) VALUES
(3, 'activity', 1, '去年听过同系列的讲座，讲得很扎实，今年继续报名。', 1, '2026-11-30 11:00:00'),
(4, 'activity', 1, '请问现场可以带孩子一起听吗？', 1, '2026-11-30 12:10:00'),
(5, 'activity', 3, '孩子很喜欢绘本剧场，希望能多办几场。', 1, '2026-12-01 09:40:00'),
(6, 'activity', 6, '古琴雅集很难得，希望领票时间能提前告知。', 0, '2026-12-01 19:30:00'),
(7, 'book', 2, '这个版本的注释很全，适合第一次读红楼梦的人。', 1, '2026-12-01 20:05:00'),
(8, 'book', 11, '读完很久没能平静，语言很克制但很有力量。', 1, '2026-12-02 08:20:00'),
(3, 'book', 1, '书里的地图很有价值，配合首图的地方文献一起看更好。', 0, '2026-12-02 10:15:00'),
(4, 'activity', 7, '特展的古籍复制品做得很精细，推荐。', 1, '2026-12-02 15:40:00');

INSERT INTO `tang_admin_log` (`user_id`, `username`, `action`, `target`, `detail`, `ip`, `created_at`) VALUES
(1, 'admin', '初始化数据', '系统', '执行数据库初始化脚本，写入分类、活动、馆藏测试数据', '127.0.0.1', '2026-11-27 09:00:00'),
(2, 'editor', '新增活动', '活动', '新增活动《京韵书香：北京中轴线的历史文脉》', '127.0.0.1', '2026-11-27 10:20:00'),
(2, 'editor', '新增活动', '活动', '新增活动《数字阅读体验展：从竹简到电子书》', '127.0.0.1', '2026-11-28 09:10:00'),
(2, 'editor', '新增馆藏', '馆藏', '新增馆藏《北京城记》', '127.0.0.1', '2026-11-25 09:00:00'),
(2, 'editor', '修改馆藏', '馆藏', '调整《时间简史》可借状态为已借出', '127.0.0.1', '2026-12-01 10:00:00'),
(1, 'admin', '修改用户', '用户', '将用户 editor 的角色调整为内容编辑', '127.0.0.1', '2026-12-01 11:30:00'),
(1, 'admin', '审核评论', '评论', '通过评论 #2', '127.0.0.1', '2026-12-02 09:00:00'),
(1, 'admin', '修改分类', '分类', '调整活动分类排序', '127.0.0.1', '2026-12-02 09:20:00');

```
## 三、重建步骤

1. 确认 MySQL 已启动，`backend/.env` 中 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME` 正确。
2. 执行 `node backend/tools/tang_init_db.js`（或手动在 MySQL 客户端执行上方 SQL）。
3. 启动服务：`node backend/server.js`，访问 `http://localhost:9303`。
4. 使用 `admin / 123456` 登录后台验证数据。

## 四、数据关系说明

- `tang_activity.category_id`、`tang_book.category_id` → `tang_category.id`
- `tang_favorite.user_id`、`tang_comment.user_id`、`tang_admin_log.user_id` → `tang_user.id`
- `tang_favorite` 对 `(user_id, target_type, target_id)` 建立唯一键，避免重复收藏。
- 删除用户时收藏与评论级联删除；分类被内容引用时不允许删除（业务层校验）。

## 五、封面图更新记录（2026-12-13）

活动与馆藏封面由本地 SVG 占位图替换为下载到 `frontend/images/activities/`、`frontend/images/books/` 的真实图片，执行语句如下（`tang_init.sql` 中已同步为相同路径）：

```sql
-- 活动封面（10 条）
UPDATE tang_activity SET cover = CONCAT('images/activities/tang_activity_', id, '.jpg') WHERE id BETWEEN 1 AND 10;

-- 馆藏封面（12 条）
UPDATE tang_book SET cover = CONCAT('images/books/tang_book_', id, '.jpg') WHERE id BETWEEN 1 AND 12;
```


## 六、新增数据记录（2026-12-13）

新增 2 本馆藏与 3 场活动，封面图片同步下载至本地 `frontend/images/books/`、`frontend/images/activities/`，`backend/sql/tang_init.sql` 与根目录 `24001010303-tangyibin.sql` 已同步。

```sql
INSERT INTO `tang_book` (`id`, `category_id`, `title`, `author`, `publisher`, `isbn`, `cover`, `summary`, `content`, `location`, `available`, `views`, `status`, `created_at`) VALUES
(13, 11, '四世同堂', '老舍', '人民文学出版社', '9787020024049', 'images/books/tang_book_13.jpg', '以小羊圈胡同祁家四代人的命运为线索，写尽北平沦陷八年的屈辱、坚守与人心。', '……', '三层中文图书借阅区 B-06-08', 1, 486, 1, '2026-12-13 10:00:00'),
(14, 11, '穆斯林的葬礼', '霍达', '北京十月文艺出版社', '9787530203194', 'images/books/tang_book_14.jpg', '以一个穆斯林家族三代人的命运浮沉，交织爱情、信仰与时代变迁的茅盾文学奖长篇。', '……', '三层中文图书借阅区 B-07-04', 1, 352, 1, '2026-12-13 10:10:00');

INSERT INTO `tang_activity` (`id`, `category_id`, `title`, `cover`, `summary`, `content`, `start_time`, `end_time`, `location`, `views`, `status`, `created_at`) VALUES
(11, 4, '老舍与北京城：《四世同堂》共读沙龙', 'images/activities/tang_activity_11.jpg', '围绕《四世同堂》中的小羊圈胡同与北平生活，邀请老舍研究者与读者共读片段。', '……', '2026-12-21 14:00:00', '2026-12-21 16:00:00', '二层多功能厅', 128, 1, '2026-12-13 10:20:00'),
(12, 2, '京城旧影：百年北京老照片特展', 'images/activities/tang_activity_12.jpg', '从清末城門到上世纪八十年代的街巷，百余幅馆藏与征集老照片，呈现北京城的日常与变迁。', '……', '2026-12-22 09:00:00', '2027-01-10 17:00:00', '一层展览厅', 96, 1, '2026-12-13 10:30:00'),
(13, 4, '古籍修复技艺体验工作坊', 'images/activities/tang_activity_13.jpg', '在修复师指导下认识纸张、糨糊与工具，动手完成一页线装书的补纸与装订。', '……', '2026-12-19 14:00:00', '2026-12-19 16:00:00', '三层古籍修复室', 74, 1, '2026-12-13 10:40:00');
```

执行后馆藏共 14 条、活动共 13 条。
