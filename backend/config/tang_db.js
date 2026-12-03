/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 数据库连接配置（MySQL）
 * 凭据统一从 backend/.env 读取，不在代码中出现
 */
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const tangPool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  // 日期统一以字符串返回，便于前端直接展示
  dateStrings: true
});

/** 检测数据库是否可用 */
async function tangCheckDb() {
  try {
    const tangConn = await tangPool.getConnection();
    await tangConn.ping();
    tangConn.release();
    return true;
  } catch (err) {
    console.error('[tang] 数据库连接失败：', err.message);
    return false;
  }
}

module.exports = { tangPool, tangCheckDb };
