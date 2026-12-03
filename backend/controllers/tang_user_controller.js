/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 用户控制器：个人资料、收藏、评论
 * 所有接口均需登录（由 tangAuth 中间件保证）
 */
const { tangOk, tangFail, tangPageParams, tangPageData } = require('../utils/tang_response');
const { tangFindUserById, tangUpdateUserProfile } = require('../models/tang_user_model');
const {
  tangFindFavorites, tangFindFavorite, tangCreateFavorite, tangDeleteFavorite, tangCountFavorite,
  tangFindApprovedComments, tangCreateComment
} = require('../models/tang_interaction_model');
const { tangFindActivityById, tangFindBookById } = require('../models/tang_content_model');

const TANG_TARGET_TYPES = ['activity', 'book'];

/** GET /api/user/profile */
async function tangHandleProfileGet(tangReq, tangRes) {
  const tangUser = await tangFindUserById(tangReq.tangUser.id);
  if (!tangUser) {
    return tangFail(tangRes, 404, '用户不存在');
  }
  const tangFavoriteCount = await tangCountFavorite(tangReq.tangUser.id);
  return tangOk(tangRes, { user: tangUser, favoriteCount: tangFavoriteCount });
}

/** PUT /api/user/profile */
async function tangHandleProfileUpdate(tangReq, tangRes) {
  const tangBody = tangReq.body || {};
  const tangNickname = String(tangBody.nickname || '').trim();
  const tangEmail = String(tangBody.email || '').trim();
  const tangPhone = String(tangBody.phone || '').trim();

  if (tangNickname.length < 2 || tangNickname.length > 20) {
    return tangFail(tangRes, 400, '昵称长度需为 2~20 个字符');
  }
  if (tangEmail && !/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(tangEmail)) {
    return tangFail(tangRes, 400, '邮箱格式不正确');
  }
  if (tangPhone && !/^1[3-9]\d{9}$/.test(tangPhone)) {
    return tangFail(tangRes, 400, '手机号格式不正确');
  }

  await tangUpdateUserProfile(tangReq.tangUser.id, {
    nickname: tangNickname, email: tangEmail, phone: tangPhone
  });
  const tangUser = await tangFindUserById(tangReq.tangUser.id);
  return tangOk(tangRes, tangUser, '资料已更新');
}

/** GET /api/user/favorites */
async function tangHandleFavoriteList(tangReq, tangRes) {
  const { tangPage, tangSize, tangOffset } = tangPageParams(tangReq.query);
  const { tangTotal, tangList } = await tangFindFavorites(tangReq.tangUser.id, tangSize, tangOffset);
  return tangOk(tangRes, tangPageData(tangTotal, tangPage, tangSize, tangList));
}

/** POST /api/user/favorites */
async function tangHandleFavoriteAdd(tangReq, tangRes) {
  const tangTargetType = String((tangReq.body || {}).targetType || '');
  const tangTargetId = parseInt((tangReq.body || {}).targetId, 10);
  if (!TANG_TARGET_TYPES.includes(tangTargetType) || !tangTargetId) {
    return tangFail(tangRes, 400, '收藏对象不正确');
  }

  const tangExists = await tangFindFavorite(tangReq.tangUser.id, tangTargetType, tangTargetId);
  if (tangExists) {
    return tangOk(tangRes, { id: tangExists.id }, '已收藏');
  }

  const tangTarget = tangTargetType === 'activity'
    ? await tangFindActivityById(tangTargetId, false)
    : await tangFindBookById(tangTargetId, false);
  if (!tangTarget) {
    return tangFail(tangRes, 404, '收藏的内容不存在');
  }

  const tangFavoriteId = await tangCreateFavorite(tangReq.tangUser.id, tangTargetType, tangTargetId);
  return tangOk(tangRes, { id: tangFavoriteId }, '收藏成功');
}

/** DELETE /api/user/favorites/:id */
async function tangHandleFavoriteDelete(tangReq, tangRes) {
  const tangFavoriteId = parseInt(tangReq.params.id, 10);
  if (!tangFavoriteId) {
    return tangFail(tangRes, 400, '收藏 id 不正确');
  }
  const tangAffected = await tangDeleteFavorite(tangReq.tangUser.id, tangFavoriteId);
  if (!tangAffected) {
    return tangFail(tangRes, 404, '收藏记录不存在');
  }
  return tangOk(tangRes, null, '已取消收藏');
}

/** GET /api/comments?targetType=&targetId= */
async function tangHandleCommentList(tangReq, tangRes) {
  const tangTargetType = String(tangReq.query.targetType || '');
  const tangTargetId = parseInt(tangReq.query.targetId, 10);
  if (!TANG_TARGET_TYPES.includes(tangTargetType) || !tangTargetId) {
    return tangFail(tangRes, 400, '评论对象不正确');
  }
  const { tangPage, tangSize, tangOffset } = tangPageParams(tangReq.query);
  const { tangTotal, tangList } = await tangFindApprovedComments(tangTargetType, tangTargetId, tangSize, tangOffset);
  return tangOk(tangRes, tangPageData(tangTotal, tangPage, tangSize, tangList));
}

/** POST /api/comments */
async function tangHandleCommentCreate(tangReq, tangRes) {
  const tangBody = tangReq.body || {};
  const tangTargetType = String(tangBody.targetType || '');
  const tangTargetId = parseInt(tangBody.targetId, 10);
  const tangContent = String(tangBody.content || '').trim();

  if (!TANG_TARGET_TYPES.includes(tangTargetType) || !tangTargetId) {
    return tangFail(tangRes, 400, '评论对象不正确');
  }
  if (tangContent.length < 2 || tangContent.length > 300) {
    return tangFail(tangRes, 400, '评论内容需为 2~300 个字符');
  }

  const tangTarget = tangTargetType === 'activity'
    ? await tangFindActivityById(tangTargetId, false)
    : await tangFindBookById(tangTargetId, false);
  if (!tangTarget) {
    return tangFail(tangRes, 404, '评论的内容不存在');
  }

  const tangCommentId = await tangCreateComment({
    userId: tangReq.tangUser.id,
    targetType: tangTargetType,
    targetId: tangTargetId,
    content: tangContent
  });
  return tangOk(tangRes, { id: tangCommentId }, '评论已提交，审核通过后展示');
}

module.exports = {
  tangHandleProfileGet,
  tangHandleProfileUpdate,
  tangHandleFavoriteList,
  tangHandleFavoriteAdd,
  tangHandleFavoriteDelete,
  tangHandleCommentList,
  tangHandleCommentCreate
};
