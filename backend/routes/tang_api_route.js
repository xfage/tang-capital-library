/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 接口路由（Router）
 * 所有接口统一以 /api 为前缀，在 app.js 中挂载
 */
const express = require('express');
const tangSiteController = require('../controllers/tang_site_controller');
const tangDbController = require('../controllers/tang_db_controller');

const tangApiRouter = express.Router();

// 项目基础信息
tangApiRouter.get('/site/info', tangSiteController.tangHandleSiteInfo);
// 服务健康检查
tangApiRouter.get('/health', tangSiteController.tangHandleHealth);
// 数据库连接测试
tangApiRouter.post('/db/connect', tangDbController.tangHandleConnect);

module.exports = tangApiRouter;
