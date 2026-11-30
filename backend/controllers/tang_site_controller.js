/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 站点控制器（Controller）
 * 统一响应格式：{ code, msg, data }
 */
const { tangGetSiteInfo } = require('../models/tang_site_model');
const { tangCheckDb } = require('../config/tang_db');

/** GET /api/site/info 返回项目基础信息 */
async function tangHandleSiteInfo(tangReq, tangRes) {
  try {
    const tangData = tangGetSiteInfo();
    console.log('[tang] GET /api/site/info 响应成功');
    tangRes.json({ code: 0, msg: '获取项目信息成功', data: tangData });
  } catch (err) {
    console.error('[tang] GET /api/site/info 失败：', err.message);
    tangRes.status(500).json({ code: 500, msg: '获取项目信息失败', data: null });
  }
}

/** GET /api/health 服务健康检查（含数据库连通性） */
async function tangHandleHealth(tangReq, tangRes) {
  try {
    const tangDbOk = await tangCheckDb();
    const tangData = {
      tangService: 'tang-capital-library-api',
      tangPort: 9303,
      tangDbConnected: tangDbOk,
      tangServerTime: new Date().toISOString()
    };
    console.log('[tang] GET /api/health 响应成功', tangData);
    tangRes.json({ code: 0, msg: '服务运行正常', data: tangData });
  } catch (err) {
    console.error('[tang] GET /api/health 失败：', err.message);
    tangRes.status(500).json({ code: 500, msg: '健康检查失败', data: null });
  }
}

module.exports = { tangHandleSiteInfo, tangHandleHealth };
