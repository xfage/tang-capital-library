/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 后台接口路由（Router）
 * 统一要求登录；用户管理与操作日志仅 admin 可访问
 */
const express = require('express');
const tangAdminController = require('../controllers/tang_admin_controller');
const tangAiController = require('../controllers/tang_ai_controller');
const { tangRequireRole } = require('../middlewares/tang_auth');

const tangAdminRouter = express.Router();

// 仪表盘统计
tangAdminRouter.get('/stats/overview', tangAdminController.tangHandleAdminStats);

// 活动管理
tangAdminRouter.get('/activities', tangAdminController.tangHandleAdminActivityList);
tangAdminRouter.get('/activities/:id', tangAdminController.tangHandleAdminActivityDetail);
tangAdminRouter.post('/activities', tangAdminController.tangHandleAdminActivityCreate);
tangAdminRouter.put('/activities/:id', tangAdminController.tangHandleAdminActivityUpdate);
tangAdminRouter.delete('/activities/:id', tangAdminController.tangHandleAdminActivityDelete);

// 馆藏管理
tangAdminRouter.get('/books', tangAdminController.tangHandleAdminBookList);
tangAdminRouter.get('/books/:id', tangAdminController.tangHandleAdminBookDetail);
tangAdminRouter.post('/books', tangAdminController.tangHandleAdminBookCreate);
tangAdminRouter.put('/books/:id', tangAdminController.tangHandleAdminBookUpdate);
tangAdminRouter.delete('/books/:id', tangAdminController.tangHandleAdminBookDelete);

// 分类管理
tangAdminRouter.get('/categories', tangAdminController.tangHandleAdminCategoryList);
tangAdminRouter.post('/categories', tangAdminController.tangHandleAdminCategoryCreate);
tangAdminRouter.put('/categories/:id', tangAdminController.tangHandleAdminCategoryUpdate);
tangAdminRouter.delete('/categories/:id', tangAdminController.tangHandleAdminCategoryDelete);

// 评论审核
tangAdminRouter.get('/comments', tangAdminController.tangHandleAdminCommentList);
tangAdminRouter.put('/comments/:id/status', tangAdminController.tangHandleAdminCommentStatus);

// AI 内容摘要
tangAdminRouter.post('/ai/summary', tangAiController.tangHandleSummary);

// 用户管理（仅 admin）
tangAdminRouter.get('/users', tangRequireRole('admin'), tangAdminController.tangHandleAdminUserList);
tangAdminRouter.put('/users/:id', tangRequireRole('admin'), tangAdminController.tangHandleAdminUserUpdate);

// 操作日志（仅 admin）
tangAdminRouter.get('/logs', tangRequireRole('admin'), tangAdminController.tangHandleAdminLogList);

module.exports = tangAdminRouter;
