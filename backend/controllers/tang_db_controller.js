/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 数据库连接测试控制器（Controller）
 */
const { tangTestConnection } = require('../models/tang_db_model');

/** 把 MySQL 错误码转成可读提示 */
function tangFormatDbError(tangErr) {
  const tangErrorMap = {
    ER_ACCESS_DENIED_ERROR: '用户名或密码错误，数据库拒绝连接',
    ER_DBACCESS_DENIED_ERROR: '该账号没有访问目标数据库的权限',
    ER_BAD_DB_ERROR: '目标数据库不存在',
    ECONNREFUSED: 'MySQL 服务未启动或端口不可达',
    ETIMEDOUT: '连接数据库超时',
    ENOTFOUND: '数据库主机地址无法解析',
    PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED: '数据库认证失败，请检查用户名与密码',
    ER_NOT_SUPPORTED_AUTH_MODE: '该账号的认证方式不受支持，请检查 MySQL 用户配置'
  };
  return tangErrorMap[tangErr.code] || '数据库连接失败';
}

/** POST /api/db/connect 测试数据库连接 */
async function tangHandleConnect(tangReq, tangRes) {
  const tangBody = tangReq.body || {};
  const tangUser = String(tangBody.tangUser || '').trim();
  const tangPassword = String(tangBody.tangPassword || '');

  if (!tangUser || !tangPassword) {
    console.warn('[tang] POST /api/db/connect 参数缺失');
    return tangRes.json({ code: 1000, msg: '用户名和密码不能为空', data: null });
  }

  try {
    const tangData = await tangTestConnection(tangUser, tangPassword);
    console.log('[tang] POST /api/db/connect 连接成功：', tangData);
    return tangRes.json({ code: 0, msg: '数据库连接成功', data: tangData });
  } catch (tangErr) {
    const tangMsg = tangFormatDbError(tangErr);
    console.error('[tang] POST /api/db/connect 连接失败：', tangErr.code, tangErr.message);
    return tangRes.json({
      code: 1001,
      msg: tangMsg,
      data: {
        tangErrorCode: tangErr.code || 'UNKNOWN',
        tangErrorDetail: tangErr.message
      }
    });
  }
}

module.exports = { tangHandleConnect };
