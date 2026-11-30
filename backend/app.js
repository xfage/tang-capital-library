/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * Express 应用装配
 * - 允许所有跨域访问
 * - 以 express.static 托管 frontend/ 目录
 * - 接口统一挂在 /api 前缀下
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const tangApiRouter = require('./routes/tang_api_route');

const tangApp = express();

tangApp.use(cors({ origin: '*' }));
tangApp.use(express.json());
tangApp.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
tangApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 接口路由
tangApp.use('/api', tangApiRouter);

// 未匹配的 /api 请求
tangApp.use('/api', (tangReq, tangRes) => {
  console.warn('[tang] 接口不存在：', tangReq.method, tangReq.originalUrl);
  tangRes.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 统一错误处理
tangApp.use((tangErr, tangReq, tangRes, tangNext) => {
  console.error('[tang] 服务器异常：', tangErr.message);
  tangRes.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

module.exports = tangApp;
