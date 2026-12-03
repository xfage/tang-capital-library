/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 数据库初始化脚本（工具）
 * 用法：node backend/tools/tang_init_db.js
 * 作用：读取 backend/sql/tang_init.sql，重建表结构并写入测试数据
 * 说明：脚本可重复执行，执行前会删除并重建 7 张表
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function tangInitDatabase() {
  const tangSqlPath = path.join(__dirname, '..', 'sql', 'tang_init.sql');
  const tangSql = fs.readFileSync(tangSqlPath, 'utf8');

  const tangConn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
    charset: 'utf8mb4'
  });

  try {
    await tangConn.query(tangSql);
    const [tangRows] = await tangConn.query(
      'SELECT COUNT(*) AS tangTotal FROM information_schema.tables WHERE table_schema = ?',
      [process.env.DB_NAME]
    );
    console.log(`[tang] 数据库初始化完成，当前表数量：${tangRows[0].tangTotal}`);
  } finally {
    await tangConn.end();
  }
}

tangInitDatabase().catch((tangErr) => {
  console.error('[tang] 数据库初始化失败：', tangErr.message);
  process.exit(1);
});
