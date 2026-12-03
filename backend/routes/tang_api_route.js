/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 前台与通用接口路由（Router）
 * 所有接口统一以 /api 为前缀，在 app.js 中挂载
 */
const express = require('express');
const tangSiteController = require('../controllers/tang_site_controller');
const tangAuthController = require('../controllers/tang_auth_controller');
const tangContentController = require('../controllers/tang_content_controller');
const tangUserController = require('../controllers/tang_user_controller');
const tangAiController = require('../controllers/tang_ai_controller');
const tangAdminRouter = require('./tang_admin_route');
const { tangAuth, tangOptionalAuth, tangRequireRole } = require('../middlewares/tang_auth');

const tangApiRouter = express.Router();

// 项目基础信息与健康检查
tangApiRouter.get('/site/info', tangSiteController.tangHandleSiteInfo);
tangApiRouter.get('/health', tangSiteController.tangHandleHealth);

// 认证
tangApiRouter.get('/auth/captcha', tangAuthController.tangHandleCaptcha);
tangApiRouter.post('/auth/register', tangAuthController.tangHandleRegister);
tangApiRouter.post('/auth/login', tangAuthController.tangHandleLogin);

// 内容（公开）
tangApiRouter.get('/categories', tangContentController.tangHandleCategories);
tangApiRouter.get('/activities', tangContentController.tangHandleActivityList);
tangApiRouter.get('/activities/:id', tangOptionalAuth, tangContentController.tangHandleActivityDetail);
tangApiRouter.get('/books', tangContentController.tangHandleBookList);
tangApiRouter.get('/books/:id', tangOptionalAuth, tangContentController.tangHandleBookDetail);
tangApiRouter.get('/search', tangContentController.tangHandleSearch);

// 个人中心（需登录）
tangApiRouter.get('/user/profile', tangAuth, tangUserController.tangHandleProfileGet);
tangApiRouter.put('/user/profile', tangAuth, tangUserController.tangHandleProfileUpdate);
tangApiRouter.get('/user/favorites', tangAuth, tangUserController.tangHandleFavoriteList);
tangApiRouter.post('/user/favorites', tangAuth, tangUserController.tangHandleFavoriteAdd);
tangApiRouter.delete('/user/favorites/:id', tangAuth, tangUserController.tangHandleFavoriteDelete);

// 评论
tangApiRouter.get('/comments', tangUserController.tangHandleCommentList);
tangApiRouter.post('/comments', tangAuth, tangUserController.tangHandleCommentCreate);

// AI 流式问答
tangApiRouter.post('/ai/chat', tangAiController.tangHandleChat);

// 后台（需登录 + 角色校验）
tangApiRouter.use('/admin', tangAuth, tangRequireRole('admin', 'editor'), tangAdminRouter);

module.exports = tangApiRouter;
