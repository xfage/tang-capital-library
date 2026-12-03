/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 用户模型（Model）：注册、登录查询、资料修改、用户管理
 */
const { tangPool } = require('../config/tang_db');

const TANG_USER_FIELDS = 'id, username, nickname, email, phone, avatar, role, status, created_at';

async function tangFindUserByUsername(tangUsername) {
  const [tangRows] = await tangPool.query('SELECT * FROM tang_user WHERE username = ?', [tangUsername]);
  return tangRows[0] || null;
}

async function tangFindUserById(tangId) {
  const [tangRows] = await tangPool.query(
    `SELECT ${TANG_USER_FIELDS} FROM tang_user WHERE id = ?`,
    [tangId]
  );
  return tangRows[0] || null;
}

async function tangCreateUser(tangData) {
  const [tangResult] = await tangPool.query(
    'INSERT INTO tang_user (username, password, nickname, email, phone) VALUES (?, ?, ?, ?, ?)',
    [tangData.username, tangData.password, tangData.nickname, tangData.email, tangData.phone]
  );
  return tangResult.insertId;
}

async function tangUpdateUserProfile(tangId, tangData) {
  await tangPool.query(
    'UPDATE tang_user SET nickname = ?, email = ?, phone = ? WHERE id = ?',
    [tangData.nickname, tangData.email, tangData.phone, tangId]
  );
}

async function tangFindUsers(tangFilter, tangSize, tangOffset) {
  const tangWhere = [];
  const tangParams = [];
  if (tangFilter.kw) {
    tangWhere.push('(username LIKE ? OR nickname LIKE ? OR email LIKE ?)');
    const tangLike = `%${tangFilter.kw}%`;
    tangParams.push(tangLike, tangLike, tangLike);
  }
  if (tangFilter.role) {
    tangWhere.push('role = ?');
    tangParams.push(tangFilter.role);
  }
  const tangWhereSql = tangWhere.length ? `WHERE ${tangWhere.join(' AND ')}` : '';

  const [tangCountRows] = await tangPool.query(
    `SELECT COUNT(*) AS tangTotal FROM tang_user ${tangWhereSql}`,
    tangParams
  );
  const [tangRows] = await tangPool.query(
    `SELECT ${TANG_USER_FIELDS} FROM tang_user ${tangWhereSql}
     ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...tangParams, tangSize, tangOffset]
  );
  return { tangTotal: tangCountRows[0].tangTotal, tangList: tangRows };
}

async function tangUpdateUserRoleStatus(tangId, tangRole, tangStatus) {
  await tangPool.query('UPDATE tang_user SET role = ?, status = ? WHERE id = ?', [tangRole, tangStatus, tangId]);
}

module.exports = {
  tangFindUserByUsername,
  tangFindUserById,
  tangCreateUser,
  tangUpdateUserProfile,
  tangFindUsers,
  tangUpdateUserRoleStatus
};
