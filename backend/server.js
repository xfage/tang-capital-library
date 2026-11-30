/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 服务启动入口
 * 端口固定 9303
 */
const tangApp = require('./app');
const { tangCheckDb } = require('./config/tang_db');

const TANG_PORT = 9303;

tangApp.listen(TANG_PORT, async () => {
  console.log(`[tang] 服务已启动：http://localhost:${TANG_PORT}`);
  console.log(`[tang] 静态首页：http://localhost:${TANG_PORT}/index.html`);
  const tangDbOk = await tangCheckDb();
  console.log(`[tang] MySQL 连接状态：${tangDbOk ? '正常' : '未连接（请先启动 MySQL 并初始化数据库）'}`);
});
