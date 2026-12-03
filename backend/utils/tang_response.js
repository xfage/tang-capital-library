/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 统一响应工具
 * 所有接口均返回 { code, msg, data }，code = 0 表示成功
 */

/** 成功响应 */
function tangOk(tangRes, tangData = null, tangMsg = 'ok') {
  return tangRes.json({ code: 0, msg: tangMsg, data: tangData });
}

/** 失败响应：HTTP 状态码与业务 code 保持一致（400/401/403/404/500） */
function tangFail(tangRes, tangCode = 400, tangMsg = '请求失败', tangData = null) {
  const tangHttpStatus = [400, 401, 403, 404, 500].includes(tangCode) ? tangCode : 400;
  return tangRes.status(tangHttpStatus).json({ code: tangCode, msg: tangMsg, data: tangData });
}

/** 分页参数归一化：page ≥ 1，size 1~50 */
function tangPageParams(tangQuery) {
  const tangPage = Math.max(parseInt(tangQuery.page, 10) || 1, 1);
  const tangSize = Math.min(Math.max(parseInt(tangQuery.size, 10) || 10, 1), 50);
  return { tangPage, tangSize, tangOffset: (tangPage - 1) * tangSize };
}

/** 分页结果结构 */
function tangPageData(tangTotal, tangPage, tangSize, tangList) {
  return { total: tangTotal, page: tangPage, size: tangSize, list: tangList };
}

module.exports = { tangOk, tangFail, tangPageParams, tangPageData };
