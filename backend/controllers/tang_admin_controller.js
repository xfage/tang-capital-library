/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 后台控制器：活动 / 馆藏 / 分类 / 用户 / 评论 / 操作日志 / 仪表盘统计
 * 所有接口由路由层统一挂载 tangAuth + tangRequireRole 中间件
 */
const { tangOk, tangFail, tangPageParams, tangPageData } = require('../utils/tang_response');
const tangContentModel = require('../models/tang_content_model');
const { tangFindUsers, tangUpdateUserRoleStatus, tangFindUserById } = require('../models/tang_user_model');
const {
  tangFindCommentsForAdmin, tangUpdateCommentStatus, tangAddAdminLog, tangFindAdminLogs,
  tangCountPendingComments
} = require('../models/tang_interaction_model');
const {
  tangCountTable, tangCategoryStats, tangSevenDayTrend, tangTopActivities, tangTopBooks
} = require('../models/tang_stat_model');

/** 归一化日期时间：支持 2026-12-05T14:00 与 2026-12-05 14:00:00 */
function tangNormalizeDateTime(tangValue) {
  const tangText = String(tangValue || '').trim().replace('T', ' ');
  if (!tangText) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(tangText)) return `${tangText} 00:00:00`;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(tangText)) return `${tangText}:00`;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(tangText)) return tangText;
  return '';
}

/** 写后台操作日志（失败不影响主流程） */
async function tangWriteLog(tangReq, tangAction, tangTarget, tangDetail) {
  try {
    await tangAddAdminLog({
      userId: tangReq.tangUser.id,
      username: tangReq.tangUser.username,
      action: tangAction,
      target: tangTarget,
      detail: String(tangDetail || '').slice(0, 300),
      ip: (tangReq.ip || '').replace('::ffff:', '')
    });
  } catch (tangErr) {
    console.error('[tang] 操作日志写入失败：', tangErr.message);
  }
}

/* ---------------- 活动管理 ---------------- */

async function tangHandleAdminActivityList(tangReq, tangRes) {
  const { tangPage, tangSize, tangOffset } = tangPageParams(tangReq.query);
  const tangStatus = tangReq.query.status === undefined || tangReq.query.status === ''
    ? null
    : parseInt(tangReq.query.status, 10);
  const tangFilter = {
    categoryId: parseInt(tangReq.query.categoryId, 10) || 0,
    kw: String(tangReq.query.kw || '').trim(),
    status: tangStatus
  };
  const { tangTotal, tangList } = await tangContentModel.tangFindActivities(
    tangFilter, tangPage, tangSize, tangOffset, true
  );
  return tangOk(tangRes, tangPageData(tangTotal, tangPage, tangSize, tangList));
}

async function tangHandleAdminActivityDetail(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  const tangActivity = await tangContentModel.tangFindActivityById(tangId, true);
  if (!tangActivity) {
    return tangFail(tangRes, 404, '活动不存在');
  }
  return tangOk(tangRes, tangActivity);
}

function tangValidateActivity(tangBody) {
  const tangData = {
    categoryId: parseInt(tangBody.categoryId, 10),
    title: String(tangBody.title || '').trim(),
    cover: String(tangBody.cover || '').trim(),
    summary: String(tangBody.summary || '').trim(),
    content: String(tangBody.content || '').trim(),
    startTime: tangNormalizeDateTime(tangBody.startTime),
    endTime: tangNormalizeDateTime(tangBody.endTime),
    location: String(tangBody.location || '').trim(),
    status: parseInt(tangBody.status, 10) === 0 ? 0 : 1
  };
  if (!tangData.categoryId) return { tangError: '请选择活动分类' };
  if (tangData.title.length < 2 || tangData.title.length > 120) return { tangError: '活动标题需为 2~120 个字符' };
  if (tangData.summary.length > 300) return { tangError: '活动摘要不能超过 300 个字符' };
  if (tangData.content.length < 10) return { tangError: '活动详情正文至少 10 个字符' };
  if (!tangData.startTime) return { tangError: '开始时间格式不正确' };
  if (tangData.endTime && tangData.endTime < tangData.startTime) return { tangError: '结束时间不能早于开始时间' };
  if (!tangData.location) return { tangError: '请填写活动地点' };
  return { tangData };
}

async function tangHandleAdminActivityCreate(tangReq, tangRes) {
  const { tangError, tangData } = tangValidateActivity(tangReq.body || {});
  if (tangError) return tangFail(tangRes, 400, tangError);

  const tangCategory = await tangContentModel.tangFindCategoryById(tangData.categoryId);
  if (!tangCategory || tangCategory.type !== 'activity') {
    return tangFail(tangRes, 400, '活动分类不存在');
  }

  const tangId = await tangContentModel.tangCreateActivity(tangData);
  await tangWriteLog(tangReq, '新增活动', '活动', `新增活动《${tangData.title}》`);
  return tangOk(tangRes, { id: tangId }, '活动已创建');
}

async function tangHandleAdminActivityUpdate(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  const tangExists = await tangContentModel.tangFindActivityById(tangId, true);
  if (!tangExists) return tangFail(tangRes, 404, '活动不存在');

  const { tangError, tangData } = tangValidateActivity(tangReq.body || {});
  if (tangError) return tangFail(tangRes, 400, tangError);

  const tangCategory = await tangContentModel.tangFindCategoryById(tangData.categoryId);
  if (!tangCategory || tangCategory.type !== 'activity') {
    return tangFail(tangRes, 400, '活动分类不存在');
  }

  await tangContentModel.tangUpdateActivity(tangId, tangData);
  await tangWriteLog(tangReq, '修改活动', '活动', `修改活动 #${tangId}《${tangData.title}》`);
  return tangOk(tangRes, { id: tangId }, '活动已更新');
}

async function tangHandleAdminActivityDelete(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  const tangExists = await tangContentModel.tangFindActivityById(tangId, true);
  if (!tangExists) return tangFail(tangRes, 404, '活动不存在');

  await tangContentModel.tangDeleteActivity(tangId);
  await tangWriteLog(tangReq, '删除活动', '活动', `删除活动 #${tangId}《${tangExists.title}》`);
  return tangOk(tangRes, null, '活动已删除');
}

/* ---------------- 馆藏管理 ---------------- */

async function tangHandleAdminBookList(tangReq, tangRes) {
  const { tangPage, tangSize, tangOffset } = tangPageParams(tangReq.query);
  const tangStatus = tangReq.query.status === undefined || tangReq.query.status === ''
    ? null
    : parseInt(tangReq.query.status, 10);
  const tangFilter = {
    categoryId: parseInt(tangReq.query.categoryId, 10) || 0,
    kw: String(tangReq.query.kw || '').trim(),
    status: tangStatus
  };
  const { tangTotal, tangList } = await tangContentModel.tangFindBooks(
    tangFilter, tangPage, tangSize, tangOffset, true
  );
  return tangOk(tangRes, tangPageData(tangTotal, tangPage, tangSize, tangList));
}

async function tangHandleAdminBookDetail(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  const tangBook = await tangContentModel.tangFindBookById(tangId, true);
  if (!tangBook) return tangFail(tangRes, 404, '馆藏不存在');
  return tangOk(tangRes, tangBook);
}

function tangValidateBook(tangBody) {
  const tangData = {
    categoryId: parseInt(tangBody.categoryId, 10),
    title: String(tangBody.title || '').trim(),
    author: String(tangBody.author || '').trim(),
    publisher: String(tangBody.publisher || '').trim(),
    isbn: String(tangBody.isbn || '').trim(),
    cover: String(tangBody.cover || '').trim(),
    summary: String(tangBody.summary || '').trim(),
    content: String(tangBody.content || '').trim(),
    location: String(tangBody.location || '').trim(),
    available: parseInt(tangBody.available, 10) === 0 ? 0 : 1,
    status: parseInt(tangBody.status, 10) === 0 ? 0 : 1
  };
  if (!tangData.categoryId) return { tangError: '请选择馆藏分类' };
  if (tangData.title.length < 1 || tangData.title.length > 120) return { tangError: '书名需为 1~120 个字符' };
  if (!tangData.author) return { tangError: '请填写作者' };
  if (tangData.summary.length > 300) return { tangError: '内容简介不能超过 300 个字符' };
  if (tangData.content.length < 10) return { tangError: '详细介绍至少 10 个字符' };
  if (!tangData.location) return { tangError: '请填写馆藏位置' };
  return { tangData };
}

async function tangHandleAdminBookCreate(tangReq, tangRes) {
  const { tangError, tangData } = tangValidateBook(tangReq.body || {});
  if (tangError) return tangFail(tangRes, 400, tangError);

  const tangCategory = await tangContentModel.tangFindCategoryById(tangData.categoryId);
  if (!tangCategory || tangCategory.type !== 'book') {
    return tangFail(tangRes, 400, '馆藏分类不存在');
  }

  const tangId = await tangContentModel.tangCreateBook(tangData);
  await tangWriteLog(tangReq, '新增馆藏', '馆藏', `新增馆藏《${tangData.title}》`);
  return tangOk(tangRes, { id: tangId }, '馆藏已创建');
}

async function tangHandleAdminBookUpdate(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  const tangExists = await tangContentModel.tangFindBookById(tangId, true);
  if (!tangExists) return tangFail(tangRes, 404, '馆藏不存在');

  const { tangError, tangData } = tangValidateBook(tangReq.body || {});
  if (tangError) return tangFail(tangRes, 400, tangError);

  const tangCategory = await tangContentModel.tangFindCategoryById(tangData.categoryId);
  if (!tangCategory || tangCategory.type !== 'book') {
    return tangFail(tangRes, 400, '馆藏分类不存在');
  }

  await tangContentModel.tangUpdateBook(tangId, tangData);
  await tangWriteLog(tangReq, '修改馆藏', '馆藏', `修改馆藏 #${tangId}《${tangData.title}》`);
  return tangOk(tangRes, { id: tangId }, '馆藏已更新');
}

async function tangHandleAdminBookDelete(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  const tangExists = await tangContentModel.tangFindBookById(tangId, true);
  if (!tangExists) return tangFail(tangRes, 404, '馆藏不存在');

  await tangContentModel.tangDeleteBook(tangId);
  await tangWriteLog(tangReq, '删除馆藏', '馆藏', `删除馆藏 #${tangId}《${tangExists.title}》`);
  return tangOk(tangRes, null, '馆藏已删除');
}

/* ---------------- 分类管理 ---------------- */

async function tangHandleAdminCategoryList(tangReq, tangRes) {
  const tangList = await tangContentModel.tangFindCategoryList();
  return tangOk(tangRes, tangList);
}

function tangValidateCategory(tangBody) {
  const tangData = {
    name: String(tangBody.name || '').trim(),
    type: tangBody.type === 'book' ? 'book' : 'activity',
    sort: parseInt(tangBody.sort, 10) || 0,
    status: parseInt(tangBody.status, 10) === 0 ? 0 : 1
  };
  if (tangData.name.length < 2 || tangData.name.length > 50) {
    return { tangError: '分类名称需为 2~50 个字符' };
  }
  return { tangData };
}

async function tangHandleAdminCategoryCreate(tangReq, tangRes) {
  const { tangError, tangData } = tangValidateCategory(tangReq.body || {});
  if (tangError) return tangFail(tangRes, 400, tangError);

  const tangId = await tangContentModel.tangCreateCategory(tangData);
  await tangWriteLog(tangReq, '新增分类', '分类', `新增${tangData.type === 'book' ? '馆藏' : '活动'}分类「${tangData.name}」`);
  return tangOk(tangRes, { id: tangId }, '分类已创建');
}

async function tangHandleAdminCategoryUpdate(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  const tangExists = await tangContentModel.tangFindCategoryById(tangId);
  if (!tangExists) return tangFail(tangRes, 404, '分类不存在');

  const { tangError, tangData } = tangValidateCategory(tangReq.body || {});
  if (tangError) return tangFail(tangRes, 400, tangError);

  await tangContentModel.tangUpdateCategory(tangId, tangData);
  await tangWriteLog(tangReq, '修改分类', '分类', `修改分类 #${tangId}「${tangData.name}」`);
  return tangOk(tangRes, null, '分类已更新');
}

async function tangHandleAdminCategoryDelete(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  const tangExists = await tangContentModel.tangFindCategoryById(tangId);
  if (!tangExists) return tangFail(tangRes, 404, '分类不存在');

  const tangUsage = await tangContentModel.tangCountCategoryUsage(tangId);
  if (tangUsage > 0) {
    return tangFail(tangRes, 400, `该分类下还有 ${tangUsage} 条内容，请先调整内容分类`);
  }

  await tangContentModel.tangDeleteCategory(tangId);
  await tangWriteLog(tangReq, '删除分类', '分类', `删除分类 #${tangId}「${tangExists.name}」`);
  return tangOk(tangRes, null, '分类已删除');
}

/* ---------------- 用户管理 ---------------- */

async function tangHandleAdminUserList(tangReq, tangRes) {
  const { tangPage, tangSize, tangOffset } = tangPageParams(tangReq.query);
  const tangFilter = {
    kw: String(tangReq.query.kw || '').trim(),
    role: ['admin', 'editor', 'user'].includes(tangReq.query.role) ? tangReq.query.role : ''
  };
  const { tangTotal, tangList } = await tangFindUsers(tangFilter, tangSize, tangOffset);
  return tangOk(tangRes, tangPageData(tangTotal, tangPage, tangSize, tangList));
}

async function tangHandleAdminUserUpdate(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  const tangUser = await tangFindUserById(tangId);
  if (!tangUser) return tangFail(tangRes, 404, '用户不存在');

  const tangBody = tangReq.body || {};
  const tangRole = ['admin', 'editor', 'user'].includes(tangBody.role) ? tangBody.role : tangUser.role;
  const tangStatus = parseInt(tangBody.status, 10) === 0 ? 0 : 1;

  if (tangId === tangReq.tangUser.id) {
    return tangFail(tangRes, 400, '不能修改自己的角色或状态');
  }

  await tangUpdateUserRoleStatus(tangId, tangRole, tangStatus);
  await tangWriteLog(tangReq, '修改用户', '用户', `用户 ${tangUser.username} 角色=${tangRole}，状态=${tangStatus}`);
  return tangOk(tangRes, null, '用户信息已更新');
}

/* ---------------- 评论审核 ---------------- */

async function tangHandleAdminCommentList(tangReq, tangRes) {
  const { tangPage, tangSize, tangOffset } = tangPageParams(tangReq.query);
  const tangStatus = tangReq.query.status === undefined || tangReq.query.status === ''
    ? null
    : parseInt(tangReq.query.status, 10);
  const tangFilter = {
    status: [0, 1, 2].includes(tangStatus) ? tangStatus : null,
    kw: String(tangReq.query.kw || '').trim()
  };
  const { tangTotal, tangList } = await tangFindCommentsForAdmin(tangFilter, tangSize, tangOffset);
  return tangOk(tangRes, tangPageData(tangTotal, tangPage, tangSize, tangList));
}

async function tangHandleAdminCommentStatus(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  const tangStatus = parseInt((tangReq.body || {}).status, 10);
  if (![1, 2].includes(tangStatus)) {
    return tangFail(tangRes, 400, '审核状态不正确');
  }
  await tangUpdateCommentStatus(tangId, tangStatus);
  await tangWriteLog(tangReq, '审核评论', '评论', `${tangStatus === 1 ? '通过' : '拒绝'}评论 #${tangId}`);
  return tangOk(tangRes, null, tangStatus === 1 ? '评论已通过' : '评论已拒绝');
}

/* ---------------- 操作日志 ---------------- */

async function tangHandleAdminLogList(tangReq, tangRes) {
  const { tangPage, tangSize, tangOffset } = tangPageParams(tangReq.query);
  const tangKw = String(tangReq.query.kw || '').trim();
  const { tangTotal, tangList } = await tangFindAdminLogs(tangSize, tangOffset, tangKw);
  return tangOk(tangRes, tangPageData(tangTotal, tangPage, tangSize, tangList));
}

/* ---------------- 仪表盘统计 ---------------- */

async function tangHandleAdminStats(tangReq, tangRes) {
  const [tangActivityTotal, tangBookTotal, tangUserTotal, tangPendingComments,
    tangActivityCategory, tangBookCategory, tangTrend, tangTopActivity, tangTopBook] = await Promise.all([
    tangCountTable('tang_activity'),
    tangCountTable('tang_book'),
    tangCountTable('tang_user'),
    tangCountPendingComments(),
    tangCategoryStats('activity'),
    tangCategoryStats('book'),
    tangSevenDayTrend(),
    tangTopActivities(5),
    tangTopBooks(5)
  ]);

  return tangOk(tangRes, {
    totals: {
      activity: tangActivityTotal,
      book: tangBookTotal,
      user: tangUserTotal,
      comment: tangPendingComments
    },
    activityCategories: tangActivityCategory,
    bookCategories: tangBookCategory,
    trend: tangTrend,
    topActivities: tangTopActivity,
    topBooks: tangTopBook
  });
}

module.exports = {
  tangHandleAdminActivityList,
  tangHandleAdminActivityDetail,
  tangHandleAdminActivityCreate,
  tangHandleAdminActivityUpdate,
  tangHandleAdminActivityDelete,
  tangHandleAdminBookList,
  tangHandleAdminBookDetail,
  tangHandleAdminBookCreate,
  tangHandleAdminBookUpdate,
  tangHandleAdminBookDelete,
  tangHandleAdminCategoryList,
  tangHandleAdminCategoryCreate,
  tangHandleAdminCategoryUpdate,
  tangHandleAdminCategoryDelete,
  tangHandleAdminUserList,
  tangHandleAdminUserUpdate,
  tangHandleAdminCommentList,
  tangHandleAdminCommentStatus,
  tangHandleAdminLogList,
  tangHandleAdminStats
};
