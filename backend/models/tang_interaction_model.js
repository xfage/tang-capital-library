/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 互动模型（Model）：收藏、评论、后台操作日志
 */
const { tangPool } = require('../config/tang_db');

/* ---------------- 收藏 ---------------- */

async function tangFindFavorites(tangUserId, tangSize, tangOffset) {
  const [tangCountRows] = await tangPool.query(
    'SELECT COUNT(*) AS tangTotal FROM tang_favorite WHERE user_id = ?',
    [tangUserId]
  );
  const [tangRows] = await tangPool.query(
    `SELECT f.id, f.target_type, f.target_id, f.created_at,
       COALESCE(a.title, b.title) AS target_title,
       COALESCE(a.cover, b.cover) AS target_cover,
       COALESCE(a.summary, b.summary) AS target_summary,
       COALESCE(a.start_time, NULL) AS target_start_time,
       COALESCE(b.author, '') AS target_author
     FROM tang_favorite f
     LEFT JOIN tang_activity a ON f.target_type = 'activity' AND a.id = f.target_id
     LEFT JOIN tang_book b ON f.target_type = 'book' AND b.id = f.target_id
     WHERE f.user_id = ?
     ORDER BY f.id DESC LIMIT ? OFFSET ?`,
    [tangUserId, tangSize, tangOffset]
  );
  return { tangTotal: tangCountRows[0].tangTotal, tangList: tangRows };
}

async function tangFindFavorite(tangUserId, tangTargetType, tangTargetId) {
  const [tangRows] = await tangPool.query(
    'SELECT id FROM tang_favorite WHERE user_id = ? AND target_type = ? AND target_id = ?',
    [tangUserId, tangTargetType, tangTargetId]
  );
  return tangRows[0] || null;
}

async function tangCreateFavorite(tangUserId, tangTargetType, tangTargetId) {
  const [tangResult] = await tangPool.query(
    'INSERT INTO tang_favorite (user_id, target_type, target_id) VALUES (?, ?, ?)',
    [tangUserId, tangTargetType, tangTargetId]
  );
  return tangResult.insertId;
}

async function tangDeleteFavorite(tangUserId, tangFavoriteId) {
  const [tangResult] = await tangPool.query(
    'DELETE FROM tang_favorite WHERE id = ? AND user_id = ?',
    [tangFavoriteId, tangUserId]
  );
  return tangResult.affectedRows;
}

async function tangCountFavorite(tangUserId) {
  const [tangRows] = await tangPool.query(
    'SELECT COUNT(*) AS tangCount FROM tang_favorite WHERE user_id = ?',
    [tangUserId]
  );
  return tangRows[0].tangCount;
}

/* ---------------- 评论 ---------------- */

async function tangFindApprovedComments(tangTargetType, tangTargetId, tangSize, tangOffset) {
  const [tangCountRows] = await tangPool.query(
    'SELECT COUNT(*) AS tangTotal FROM tang_comment WHERE target_type = ? AND target_id = ? AND status = 1',
    [tangTargetType, tangTargetId]
  );
  const [tangRows] = await tangPool.query(
    `SELECT c.id, c.content, c.created_at, u.nickname, u.username
     FROM tang_comment c LEFT JOIN tang_user u ON u.id = c.user_id
     WHERE c.target_type = ? AND c.target_id = ? AND c.status = 1
     ORDER BY c.id DESC LIMIT ? OFFSET ?`,
    [tangTargetType, tangTargetId, tangSize, tangOffset]
  );
  return { tangTotal: tangCountRows[0].tangTotal, tangList: tangRows };
}

async function tangCreateComment(tangData) {
  const [tangResult] = await tangPool.query(
    'INSERT INTO tang_comment (user_id, target_type, target_id, content, status) VALUES (?, ?, ?, ?, 0)',
    [tangData.userId, tangData.targetType, tangData.targetId, tangData.content]
  );
  return tangResult.insertId;
}

async function tangFindCommentsForAdmin(tangFilter, tangSize, tangOffset) {
  const tangWhere = [];
  const tangParams = [];
  if (tangFilter.status === 0 || tangFilter.status === 1 || tangFilter.status === 2) {
    tangWhere.push('c.status = ?');
    tangParams.push(tangFilter.status);
  }
  if (tangFilter.kw) {
    tangWhere.push('c.content LIKE ?');
    tangParams.push(`%${tangFilter.kw}%`);
  }
  const tangWhereSql = tangWhere.length ? `WHERE ${tangWhere.join(' AND ')}` : '';

  const [tangCountRows] = await tangPool.query(
    `SELECT COUNT(*) AS tangTotal FROM tang_comment c ${tangWhereSql}`,
    tangParams
  );
  const [tangRows] = await tangPool.query(
    `SELECT c.id, c.content, c.status, c.created_at, c.target_type, c.target_id,
       u.nickname, u.username,
       COALESCE(a.title, b.title, '已删除内容') AS target_title
     FROM tang_comment c
     LEFT JOIN tang_user u ON u.id = c.user_id
     LEFT JOIN tang_activity a ON c.target_type = 'activity' AND a.id = c.target_id
     LEFT JOIN tang_book b ON c.target_type = 'book' AND b.id = c.target_id
     ${tangWhereSql}
     ORDER BY c.id DESC LIMIT ? OFFSET ?`,
    [...tangParams, tangSize, tangOffset]
  );
  return { tangTotal: tangCountRows[0].tangTotal, tangList: tangRows };
}

async function tangUpdateCommentStatus(tangId, tangStatus) {
  await tangPool.query('UPDATE tang_comment SET status = ? WHERE id = ?', [tangStatus, tangId]);
}

async function tangCountPendingComments() {
  const [tangRows] = await tangPool.query('SELECT COUNT(*) AS tangCount FROM tang_comment WHERE status = 0');
  return tangRows[0].tangCount;
}

/* ---------------- 后台操作日志 ---------------- */

async function tangAddAdminLog(tangData) {
  await tangPool.query(
    'INSERT INTO tang_admin_log (user_id, username, action, target, detail, ip) VALUES (?, ?, ?, ?, ?, ?)',
    [tangData.userId, tangData.username, tangData.action, tangData.target, tangData.detail, tangData.ip]
  );
}

async function tangFindAdminLogs(tangSize, tangOffset, tangKw) {
  const tangParams = [];
  let tangWhereSql = '';
  if (tangKw) {
    tangWhereSql = 'WHERE (action LIKE ? OR detail LIKE ? OR username LIKE ?)';
    const tangLike = `%${tangKw}%`;
    tangParams.push(tangLike, tangLike, tangLike);
  }
  const [tangCountRows] = await tangPool.query(
    `SELECT COUNT(*) AS tangTotal FROM tang_admin_log ${tangWhereSql}`,
    tangParams
  );
  const [tangRows] = await tangPool.query(
    `SELECT id, user_id, username, action, target, detail, ip, created_at
     FROM tang_admin_log ${tangWhereSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...tangParams, tangSize, tangOffset]
  );
  return { tangTotal: tangCountRows[0].tangTotal, tangList: tangRows };
}

module.exports = {
  tangFindFavorites,
  tangFindFavorite,
  tangCreateFavorite,
  tangDeleteFavorite,
  tangCountFavorite,
  tangFindApprovedComments,
  tangCreateComment,
  tangFindCommentsForAdmin,
  tangUpdateCommentStatus,
  tangCountPendingComments,
  tangAddAdminLog,
  tangFindAdminLogs
};
