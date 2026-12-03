/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 内容控制器：分类、活动列表/详情、馆藏列表/详情、搜索
 * 前台只返回已发布（status = 1）的数据
 */
const { tangOk, tangFail, tangPageParams, tangPageData } = require('../utils/tang_response');
const tangContentModel = require('../models/tang_content_model');
const { tangFindFavorite } = require('../models/tang_interaction_model');

/** GET /api/categories?type=activity */
async function tangHandleCategories(tangReq, tangRes) {
  const tangType = tangReq.query.type === 'book' ? 'book' : 'activity';
  const tangList = await tangContentModel.tangFindCategories(tangType, true);
  return tangOk(tangRes, tangList);
}

/** GET /api/activities */
async function tangHandleActivityList(tangReq, tangRes) {
  const { tangPage, tangSize, tangOffset } = tangPageParams(tangReq.query);
  const tangFilter = {
    categoryId: parseInt(tangReq.query.categoryId, 10) || 0,
    kw: String(tangReq.query.kw || '').trim()
  };
  const { tangTotal, tangList } = await tangContentModel.tangFindActivities(
    tangFilter, tangPage, tangSize, tangOffset, false
  );
  return tangOk(tangRes, tangPageData(tangTotal, tangPage, tangSize, tangList));
}

/** GET /api/activities/:id */
async function tangHandleActivityDetail(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  if (!tangId) {
    return tangFail(tangRes, 400, '活动 id 不正确');
  }
  const tangActivity = await tangContentModel.tangFindActivityById(tangId, false);
  if (!tangActivity) {
    return tangFail(tangRes, 404, '活动不存在或已下线');
  }
  await tangContentModel.tangIncreaseActivityViews(tangId);
  tangActivity.views += 1;

  let tangRelated = await tangContentModel.tangFindRelatedActivities(tangActivity.category_id, tangId, 3);
  if (tangRelated.length < 3) {
    const tangExcludeIds = [tangId, ...tangRelated.map((tangItem) => tangItem.id)];
    const tangMore = await tangContentModel.tangFindMoreActivities(tangExcludeIds, 3 - tangRelated.length);
    tangRelated = tangRelated.concat(tangMore);
  }
  let tangIsFavorite = false;
  if (tangReq.tangUser) {
    const tangFavorite = await tangFindFavorite(tangReq.tangUser.id, 'activity', tangId);
    tangIsFavorite = Boolean(tangFavorite);
  }
  return tangOk(tangRes, { detail: tangActivity, related: tangRelated, isFavorite: tangIsFavorite });
}

/** GET /api/books */
async function tangHandleBookList(tangReq, tangRes) {
  const { tangPage, tangSize, tangOffset } = tangPageParams(tangReq.query);
  const tangFilter = {
    categoryId: parseInt(tangReq.query.categoryId, 10) || 0,
    kw: String(tangReq.query.kw || '').trim()
  };
  const { tangTotal, tangList } = await tangContentModel.tangFindBooks(
    tangFilter, tangPage, tangSize, tangOffset, false
  );
  return tangOk(tangRes, tangPageData(tangTotal, tangPage, tangSize, tangList));
}

/** GET /api/books/:id */
async function tangHandleBookDetail(tangReq, tangRes) {
  const tangId = parseInt(tangReq.params.id, 10);
  if (!tangId) {
    return tangFail(tangRes, 400, '馆藏 id 不正确');
  }
  const tangBook = await tangContentModel.tangFindBookById(tangId, false);
  if (!tangBook) {
    return tangFail(tangRes, 404, '馆藏不存在或已下架');
  }
  await tangContentModel.tangIncreaseBookViews(tangId);
  tangBook.views += 1;

  let tangRelated = await tangContentModel.tangFindRelatedBooks(tangBook.category_id, tangId, 4);
  if (tangRelated.length < 4) {
    const tangExcludeIds = [tangId, ...tangRelated.map((tangItem) => tangItem.id)];
    const tangMore = await tangContentModel.tangFindMoreBooks(tangExcludeIds, 4 - tangRelated.length);
    tangRelated = tangRelated.concat(tangMore);
  }
  let tangIsFavorite = false;
  if (tangReq.tangUser) {
    const tangFavorite = await tangFindFavorite(tangReq.tangUser.id, 'book', tangId);
    tangIsFavorite = Boolean(tangFavorite);
  }
  return tangOk(tangRes, { detail: tangBook, related: tangRelated, isFavorite: tangIsFavorite });
}

/** GET /api/search?kw=&type=all|activity|book */
async function tangHandleSearch(tangReq, tangRes) {
  const tangKw = String(tangReq.query.kw || '').trim();
  const tangType = ['all', 'activity', 'book'].includes(tangReq.query.type) ? tangReq.query.type : 'all';
  if (!tangKw) {
    return tangFail(tangRes, 400, '请输入搜索关键词');
  }

  const tangResult = {
    kw: tangKw,
    type: tangType,
    total: 0,
    activities: { total: 0, list: [] },
    books: { total: 0, list: [] }
  };

  if (tangType === 'all' || tangType === 'activity') {
    const tangActivity = await tangContentModel.tangFindActivities(
      { kw: tangKw }, 1, 10, 0, false
    );
    tangResult.activities = { total: tangActivity.tangTotal, list: tangActivity.tangList };
  }
  if (tangType === 'all' || tangType === 'book') {
    const tangBook = await tangContentModel.tangFindBooks(
      { kw: tangKw }, 1, 10, 0, false
    );
    tangResult.books = { total: tangBook.tangTotal, list: tangBook.tangList };
  }
  tangResult.total = tangResult.activities.total + tangResult.books.total;
  return tangOk(tangRes, tangResult);
}

module.exports = {
  tangHandleCategories,
  tangHandleActivityList,
  tangHandleActivityDetail,
  tangHandleBookList,
  tangHandleBookDetail,
  tangHandleSearch
};
