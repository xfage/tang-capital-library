/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 鉴权中间件（JWT + RBAC）
 * - tangAuth：必须携带有效 token，否则 401
 * - tangOptionalAuth：携带 token 时解析用户，未携带时放行
 * - tangRequireRole：校验角色，越权返回 403
 */
const path = require('path');
const jwt = require('jsonwebtoken');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const TANG_JWT_SECRET = process.env.JWT_SECRET || 'tang_capital_library_secret';
const TANG_JWT_EXPIRES = '7d';

/** 签发 token */
function tangSignToken(tangUser) {
  return jwt.sign(
    { id: tangUser.id, username: tangUser.username, role: tangUser.role },
    TANG_JWT_SECRET,
    { expiresIn: TANG_JWT_EXPIRES }
  );
}

/** 从请求头解析 token */
function tangReadToken(tangReq) {
  const tangHeader = tangReq.headers.authorization || '';
  if (tangHeader.startsWith('Bearer ')) {
    return tangHeader.slice(7).trim();
  }
  return '';
}

/** 必须登录 */
function tangAuth(tangReq, tangRes, tangNext) {
  const tangToken = tangReadToken(tangReq);
  if (!tangToken) {
    return tangRes.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  try {
    tangReq.tangUser = jwt.verify(tangToken, TANG_JWT_SECRET);
    return tangNext();
  } catch (tangErr) {
    return tangRes.status(401).json({ code: 401, msg: '登录已过期，请重新登录', data: null });
  }
}

/** 可选登录：用于详情页判断收藏状态 */
function tangOptionalAuth(tangReq, tangRes, tangNext) {
  const tangToken = tangReadToken(tangReq);
  if (tangToken) {
    try {
      tangReq.tangUser = jwt.verify(tangToken, TANG_JWT_SECRET);
    } catch (tangErr) {
      tangReq.tangUser = null;
    }
  }
  return tangNext();
}

/** 角色校验，用法：tangRequireRole('admin') */
function tangRequireRole(...tangRoles) {
  return function (tangReq, tangRes, tangNext) {
    const tangUser = tangReq.tangUser;
    if (!tangUser) {
      return tangRes.status(401).json({ code: 401, msg: '未登录', data: null });
    }
    if (!tangRoles.includes(tangUser.role)) {
      return tangRes.status(403).json({ code: 403, msg: '没有访问该功能的权限', data: null });
    }
    return tangNext();
  };
}

module.exports = { tangSignToken, tangAuth, tangOptionalAuth, tangRequireRole };
