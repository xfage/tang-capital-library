/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 内容模型（Model）：分类、活动、馆藏
 * 只负责 SQL 与数据返回，不含业务判断
 */
const { tangPool } = require('../config/tang_db');

/* ---------------- 分类 ---------------- */

async function tangFindCategories(tangType, tangOnlyEnabled = true) {
  const tangSql = `SELECT id, name, type, sort, status
    FROM tang_category
    WHERE type = ? ${tangOnlyEnabled ? 'AND status = 1' : ''}
    ORDER BY sort ASC, id ASC`;
  const [tangRows] = await tangPool.query(tangSql, [tangType]);
  return tangRows;
}

async function tangFindCategoryList() {
  const [tangRows] = await tangPool.query(
    'SELECT id, name, type, sort, status, created_at FROM tang_category ORDER BY type ASC, sort ASC, id ASC'
  );
  return tangRows;
}

async function tangFindCategoryById(tangId) {
  const [tangRows] = await tangPool.query('SELECT * FROM tang_category WHERE id = ?', [tangId]);
  return tangRows[0] || null;
}

async function tangCountCategoryUsage(tangId) {
  const [tangActivityRows] = await tangPool.query(
    'SELECT COUNT(*) AS tangCount FROM tang_activity WHERE category_id = ?',
    [tangId]
  );
  const [tangBookRows] = await tangPool.query(
    'SELECT COUNT(*) AS tangCount FROM tang_book WHERE category_id = ?',
    [tangId]
  );
  return tangActivityRows[0].tangCount + tangBookRows[0].tangCount;
}

async function tangCreateCategory(tangData) {
  const [tangResult] = await tangPool.query(
    'INSERT INTO tang_category (name, type, sort, status) VALUES (?, ?, ?, ?)',
    [tangData.name, tangData.type, tangData.sort, tangData.status]
  );
  return tangResult.insertId;
}

async function tangUpdateCategory(tangId, tangData) {
  await tangPool.query(
    'UPDATE tang_category SET name = ?, type = ?, sort = ?, status = ? WHERE id = ?',
    [tangData.name, tangData.type, tangData.sort, tangData.status, tangId]
  );
}

async function tangDeleteCategory(tangId) {
  await tangPool.query('DELETE FROM tang_category WHERE id = ?', [tangId]);
}

/* ---------------- 活动 ---------------- */

function tangBuildActivityWhere(tangFilter, tangIncludeDraft) {
  const tangWhere = [];
  const tangParams = [];
  if (!tangIncludeDraft) {
    tangWhere.push('a.status = 1');
  } else if (tangFilter.status === 0 || tangFilter.status === 1) {
    tangWhere.push('a.status = ?');
    tangParams.push(tangFilter.status);
  }
  if (tangFilter.categoryId) {
    tangWhere.push('a.category_id = ?');
    tangParams.push(tangFilter.categoryId);
  }
  if (tangFilter.kw) {
    tangWhere.push('(a.title LIKE ? OR a.summary LIKE ? OR a.location LIKE ?)');
    const tangLike = `%${tangFilter.kw}%`;
    tangParams.push(tangLike, tangLike, tangLike);
  }
  return { tangWhereSql: tangWhere.length ? `WHERE ${tangWhere.join(' AND ')}` : '', tangParams };
}

async function tangFindActivities(tangFilter, tangPage, tangSize, tangOffset, tangIncludeDraft = false) {
  const { tangWhereSql, tangParams } = tangBuildActivityWhere(tangFilter, tangIncludeDraft);
  const tangCountSql = `SELECT COUNT(*) AS tangTotal FROM tang_activity a ${tangWhereSql}`;
  const [tangCountRows] = await tangPool.query(tangCountSql, tangParams);

  const tangSql = `SELECT a.id, a.category_id, a.title, a.cover, a.summary, a.start_time, a.end_time,
      a.location, a.views, a.status, a.created_at, c.name AS category_name
    FROM tang_activity a
    LEFT JOIN tang_category c ON c.id = a.category_id
    ${tangWhereSql}
    ORDER BY a.start_time DESC, a.id DESC
    LIMIT ? OFFSET ?`;
  const [tangRows] = await tangPool.query(tangSql, [...tangParams, tangSize, tangOffset]);
  return { tangTotal: tangCountRows[0].tangTotal, tangList: tangRows };
}

async function tangFindActivityById(tangId, tangIncludeDraft = false) {
  const tangSql = `SELECT a.*, c.name AS category_name
    FROM tang_activity a LEFT JOIN tang_category c ON c.id = a.category_id
    WHERE a.id = ? ${tangIncludeDraft ? '' : 'AND a.status = 1'}`;
  const [tangRows] = await tangPool.query(tangSql, [tangId]);
  return tangRows[0] || null;
}

async function tangIncreaseActivityViews(tangId) {
  await tangPool.query('UPDATE tang_activity SET views = views + 1 WHERE id = ?', [tangId]);
}

async function tangFindRelatedActivities(tangCategoryId, tangExcludeId, tangLimit = 3) {
  const [tangRows] = await tangPool.query(
    `SELECT id, title, cover, summary, start_time, location, views
     FROM tang_activity
     WHERE status = 1 AND category_id = ? AND id <> ?
     ORDER BY start_time DESC LIMIT ?`,
    [tangCategoryId, tangExcludeId, tangLimit]
  );
  return tangRows;
}

/** 同类活动不足时，补充其他分类的最新活动 */
async function tangFindMoreActivities(tangExcludeIds, tangLimit) {
  if (tangLimit <= 0) return [];
  const tangIds = tangExcludeIds.filter(Boolean);
  const tangPlaceholder = tangIds.length ? `AND id NOT IN (${tangIds.map(() => '?').join(',')})` : '';
  const [tangRows] = await tangPool.query(
    `SELECT id, title, cover, summary, start_time, location, views
     FROM tang_activity
     WHERE status = 1 ${tangPlaceholder}
     ORDER BY start_time DESC LIMIT ?`,
    [...tangIds, tangLimit]
  );
  return tangRows;
}

async function tangCreateActivity(tangData) {
  const [tangResult] = await tangPool.query(
    `INSERT INTO tang_activity
      (category_id, title, cover, summary, content, start_time, end_time, location, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tangData.categoryId, tangData.title, tangData.cover, tangData.summary,
      tangData.content, tangData.startTime, tangData.endTime || null,
      tangData.location, tangData.status
    ]
  );
  return tangResult.insertId;
}

async function tangUpdateActivity(tangId, tangData) {
  await tangPool.query(
    `UPDATE tang_activity SET category_id = ?, title = ?, cover = ?, summary = ?, content = ?,
      start_time = ?, end_time = ?, location = ?, status = ? WHERE id = ?`,
    [
      tangData.categoryId, tangData.title, tangData.cover, tangData.summary,
      tangData.content, tangData.startTime, tangData.endTime || null,
      tangData.location, tangData.status, tangId
    ]
  );
}

async function tangDeleteActivity(tangId) {
  await tangPool.query('DELETE FROM tang_activity WHERE id = ?', [tangId]);
}

/* ---------------- 馆藏 ---------------- */

function tangBuildBookWhere(tangFilter, tangIncludeDraft) {
  const tangWhere = [];
  const tangParams = [];
  if (!tangIncludeDraft) {
    tangWhere.push('b.status = 1');
  } else if (tangFilter.status === 0 || tangFilter.status === 1) {
    tangWhere.push('b.status = ?');
    tangParams.push(tangFilter.status);
  }
  if (tangFilter.categoryId) {
    tangWhere.push('b.category_id = ?');
    tangParams.push(tangFilter.categoryId);
  }
  if (tangFilter.kw) {
    tangWhere.push('(b.title LIKE ? OR b.author LIKE ? OR b.summary LIKE ? OR b.isbn LIKE ?)');
    const tangLike = `%${tangFilter.kw}%`;
    tangParams.push(tangLike, tangLike, tangLike, tangLike);
  }
  return { tangWhereSql: tangWhere.length ? `WHERE ${tangWhere.join(' AND ')}` : '', tangParams };
}

async function tangFindBooks(tangFilter, tangPage, tangSize, tangOffset, tangIncludeDraft = false) {
  const { tangWhereSql, tangParams } = tangBuildBookWhere(tangFilter, tangIncludeDraft);
  const [tangCountRows] = await tangPool.query(
    `SELECT COUNT(*) AS tangTotal FROM tang_book b ${tangWhereSql}`,
    tangParams
  );
  const [tangRows] = await tangPool.query(
    `SELECT b.id, b.category_id, b.title, b.author, b.publisher, b.cover, b.summary,
      b.location, b.available, b.views, b.status, b.created_at, c.name AS category_name
     FROM tang_book b LEFT JOIN tang_category c ON c.id = b.category_id
     ${tangWhereSql}
     ORDER BY b.id DESC LIMIT ? OFFSET ?`,
    [...tangParams, tangSize, tangOffset]
  );
  return { tangTotal: tangCountRows[0].tangTotal, tangList: tangRows };
}

async function tangFindBookById(tangId, tangIncludeDraft = false) {
  const tangSql = `SELECT b.*, c.name AS category_name
    FROM tang_book b LEFT JOIN tang_category c ON c.id = b.category_id
    WHERE b.id = ? ${tangIncludeDraft ? '' : 'AND b.status = 1'}`;
  const [tangRows] = await tangPool.query(tangSql, [tangId]);
  return tangRows[0] || null;
}

async function tangIncreaseBookViews(tangId) {
  await tangPool.query('UPDATE tang_book SET views = views + 1 WHERE id = ?', [tangId]);
}

async function tangFindRelatedBooks(tangCategoryId, tangExcludeId, tangLimit = 4) {
  const [tangRows] = await tangPool.query(
    `SELECT id, title, author, cover, summary, available
     FROM tang_book WHERE status = 1 AND category_id = ? AND id <> ?
     ORDER BY views DESC LIMIT ?`,
    [tangCategoryId, tangExcludeId, tangLimit]
  );
  return tangRows;
}

/** 同类馆藏不足时，补充其他分类的热门馆藏 */
async function tangFindMoreBooks(tangExcludeIds, tangLimit) {
  if (tangLimit <= 0) return [];
  const tangIds = tangExcludeIds.filter(Boolean);
  const tangPlaceholder = tangIds.length ? `AND id NOT IN (${tangIds.map(() => '?').join(',')})` : '';
  const [tangRows] = await tangPool.query(
    `SELECT id, title, author, cover, summary, available
     FROM tang_book WHERE status = 1 ${tangPlaceholder}
     ORDER BY views DESC LIMIT ?`,
    [...tangIds, tangLimit]
  );
  return tangRows;
}

async function tangCreateBook(tangData) {
  const [tangResult] = await tangPool.query(
    `INSERT INTO tang_book
      (category_id, title, author, publisher, isbn, cover, summary, content, location, available, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tangData.categoryId, tangData.title, tangData.author, tangData.publisher,
      tangData.isbn, tangData.cover, tangData.summary, tangData.content,
      tangData.location, tangData.available, tangData.status
    ]
  );
  return tangResult.insertId;
}

async function tangUpdateBook(tangId, tangData) {
  await tangPool.query(
    `UPDATE tang_book SET category_id = ?, title = ?, author = ?, publisher = ?, isbn = ?,
      cover = ?, summary = ?, content = ?, location = ?, available = ?, status = ? WHERE id = ?`,
    [
      tangData.categoryId, tangData.title, tangData.author, tangData.publisher,
      tangData.isbn, tangData.cover, tangData.summary, tangData.content,
      tangData.location, tangData.available, tangData.status, tangId
    ]
  );
}

async function tangDeleteBook(tangId) {
  await tangPool.query('DELETE FROM tang_book WHERE id = ?', [tangId]);
}

/* ---------------- 搜索（含 AI 检索） ---------------- */

async function tangSearchActivities(tangKw, tangLimit = 5) {
  const tangLike = `%${tangKw}%`;
  const [tangRows] = await tangPool.query(
    `SELECT id, title, summary, start_time, location, views
     FROM tang_activity WHERE status = 1 AND (title LIKE ? OR summary LIKE ? OR content LIKE ?)
     ORDER BY views DESC LIMIT ?`,
    [tangLike, tangLike, tangLike, tangLimit]
  );
  return tangRows;
}

async function tangSearchBooks(tangKw, tangLimit = 5) {
  const tangLike = `%${tangKw}%`;
  const [tangRows] = await tangPool.query(
    `SELECT id, title, author, summary, location, available, views
     FROM tang_book WHERE status = 1 AND (title LIKE ? OR author LIKE ? OR summary LIKE ? OR content LIKE ?)
     ORDER BY views DESC LIMIT ?`,
    [tangLike, tangLike, tangLike, tangLike, tangLimit]
  );
  return tangRows;
}

module.exports = {
  tangFindCategories,
  tangFindCategoryList,
  tangFindCategoryById,
  tangCountCategoryUsage,
  tangCreateCategory,
  tangUpdateCategory,
  tangDeleteCategory,
  tangFindActivities,
  tangFindActivityById,
  tangIncreaseActivityViews,
  tangFindRelatedActivities,
  tangFindMoreActivities,
  tangCreateActivity,
  tangUpdateActivity,
  tangDeleteActivity,
  tangFindBooks,
  tangFindBookById,
  tangIncreaseBookViews,
  tangFindRelatedBooks,
  tangFindMoreBooks,
  tangCreateBook,
  tangUpdateBook,
  tangDeleteBook,
  tangSearchActivities,
  tangSearchBooks
};
