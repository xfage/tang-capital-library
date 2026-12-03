/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 统计模型（Model）：仪表盘图表数据全部来自真实表
 */
const { tangPool } = require('../config/tang_db');

async function tangCountTable(tangTable) {
  const [tangRows] = await tangPool.query(`SELECT COUNT(*) AS tangCount FROM ${tangTable}`);
  return tangRows[0].tangCount;
}

async function tangCategoryStats(tangType) {
  const [tangRows] = await tangPool.query(
    `SELECT c.name, COUNT(t.id) AS tangCount
     FROM tang_category c
     LEFT JOIN ${tangType === 'activity' ? 'tang_activity' : 'tang_book'} t ON t.category_id = c.id
     WHERE c.type = ?
     GROUP BY c.id, c.name
     ORDER BY c.sort ASC`,
    [tangType]
  );
  return tangRows.map((tangRow) => ({ name: tangRow.name, count: tangRow.tangCount }));
}

/** 近 7 天新增数量（活动 + 馆藏） */
async function tangSevenDayTrend() {
  const tangDateList = [];
  for (let tangIndex = 6; tangIndex >= 0; tangIndex -= 1) {
    const tangDate = new Date();
    tangDate.setDate(tangDate.getDate() - tangIndex);
    const tangText = `${tangDate.getFullYear()}-${String(tangDate.getMonth() + 1).padStart(2, '0')}-${String(tangDate.getDate()).padStart(2, '0')}`;
    tangDateList.push(tangText);
  }

  const [tangActivityRows] = await tangPool.query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS tangDate, COUNT(*) AS tangCount
     FROM tang_activity
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY tangDate`
  );
  const [tangBookRows] = await tangPool.query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS tangDate, COUNT(*) AS tangCount
     FROM tang_book
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY tangDate`
  );

  const tangActivityMap = new Map(tangActivityRows.map((tangRow) => [tangRow.tangDate, tangRow.tangCount]));
  const tangBookMap = new Map(tangBookRows.map((tangRow) => [tangRow.tangDate, tangRow.tangCount]));

  return tangDateList.map((tangDate) => ({
    date: tangDate.slice(5),
    activity: tangActivityMap.get(tangDate) || 0,
    book: tangBookMap.get(tangDate) || 0
  }));
}

async function tangTopActivities(tangLimit = 5) {
  const [tangRows] = await tangPool.query(
    `SELECT id, title, views FROM tang_activity WHERE status = 1 ORDER BY views DESC LIMIT ?`,
    [tangLimit]
  );
  return tangRows;
}

async function tangTopBooks(tangLimit = 5) {
  const [tangRows] = await tangPool.query(
    `SELECT id, title, views FROM tang_book WHERE status = 1 ORDER BY views DESC LIMIT ?`,
    [tangLimit]
  );
  return tangRows;
}

module.exports = {
  tangCountTable,
  tangCategoryStats,
  tangSevenDayTrend,
  tangTopActivities,
  tangTopBooks
};
