/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 数据库连接测试模型（Model）
 * 使用页面输入的用户名与密码，尝试连接 .env 中配置的 MySQL 服务器与目标库
 */
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

/** 用指定账号密码测试数据库连接，成功返回连接信息，失败抛出原始错误 */
async function tangTestConnection(tangUser, tangPassword) {
  const tangStartedAt = Date.now();
  const tangConn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: 3306,
    user: tangUser,
    password: tangPassword,
    database: process.env.DB_NAME,
    connectTimeout: 5000,
    // MySQL 8 默认 caching_sha2_password，本地测试允许获取服务端公钥以完成认证
    allowPublicKeyRetrieval: true
  });

  try {
    const [tangVersionRows] = await tangConn.query('SELECT VERSION() AS tangVersion');
    const [tangTableRows] = await tangConn.query(
      'SELECT COUNT(*) AS tangTableCount FROM information_schema.tables WHERE table_schema = ?',
      [process.env.DB_NAME]
    );

    return {
      tangUser: tangUser,
      tangHost: process.env.DB_HOST,
      tangDatabase: process.env.DB_NAME,
      tangServerVersion: tangVersionRows[0].tangVersion,
      tangTableCount: tangTableRows[0].tangTableCount,
      tangCostMs: Date.now() - tangStartedAt
    };
  } finally {
    await tangConn.end();
  }
}

module.exports = { tangTestConnection };
