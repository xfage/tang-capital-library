/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 认证控制器：图形验证码、注册、登录
 * 验证码使用本地生成 SVG，不依赖任何外部服务
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { tangOk, tangFail } = require('../utils/tang_response');
const { tangSignToken } = require('../middlewares/tang_auth');
const { tangFindUserByUsername, tangFindUserById, tangCreateUser } = require('../models/tang_user_model');

/** 验证码内存存储：captchaId -> { code, expire } */
const tangCaptchaStore = new Map();
const TANG_CAPTCHA_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function tangCleanExpiredCaptcha() {
  const tangNow = Date.now();
  tangCaptchaStore.forEach((tangItem, tangKey) => {
    if (tangItem.expire < tangNow) {
      tangCaptchaStore.delete(tangKey);
    }
  });
}

function tangBuildCaptchaSvg(tangCode) {
  const tangTextNodes = tangCode
    .split('')
    .map((tangChar, tangIndex) => {
      const tangX = 16 + tangIndex * 26;
      const tangY = 28 + (tangIndex % 2 === 0 ? 0 : 3);
      const tangRotate = (tangIndex % 2 === 0 ? -1 : 1) * (6 + tangIndex * 2);
      return `<text x="${tangX}" y="${tangY}" font-size="24" font-family="Georgia,serif" font-weight="700"
        fill="#7a1d1d" transform="rotate(${tangRotate} ${tangX} ${tangY})">${tangChar}</text>`;
    })
    .join('');

  const tangLines = Array.from({ length: 4 })
    .map(() => {
      const tangX1 = Math.floor(Math.random() * 120);
      const tangY1 = Math.floor(Math.random() * 40);
      const tangX2 = Math.floor(Math.random() * 120);
      const tangY2 = Math.floor(Math.random() * 40);
      return `<line x1="${tangX1}" y1="${tangY1}" x2="${tangX2}" y2="${tangY2}" stroke="#c9b79c" stroke-width="1" />`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="44" viewBox="0 0 128 44" role="img" aria-label="图形验证码">
    <rect width="128" height="44" fill="#f7f2e8" />
    ${tangLines}
    ${tangTextNodes}
  </svg>`;
}

/** GET /api/auth/captcha */
async function tangHandleCaptcha(tangReq, tangRes) {
  tangCleanExpiredCaptcha();
  let tangCode = '';
  for (let tangIndex = 0; tangIndex < 4; tangIndex += 1) {
    tangCode += TANG_CAPTCHA_CHARS[Math.floor(Math.random() * TANG_CAPTCHA_CHARS.length)];
  }
  const tangCaptchaId = crypto.randomUUID();
  tangCaptchaStore.set(tangCaptchaId, { code: tangCode, expire: Date.now() + 5 * 60 * 1000 });
  return tangOk(tangRes, { captchaId: tangCaptchaId, svg: tangBuildCaptchaSvg(tangCode) });
}

/** 校验验证码，一次性使用 */
function tangVerifyCaptcha(tangCaptchaId, tangCaptchaCode) {
  const tangItem = tangCaptchaStore.get(tangCaptchaId);
  if (!tangItem) return '验证码已失效，请刷新后重试';
  tangCaptchaStore.delete(tangCaptchaId);
  if (tangItem.expire < Date.now()) return '验证码已过期，请刷新后重试';
  if (String(tangCaptchaCode || '').toUpperCase() !== tangItem.code) return '验证码错误';
  return '';
}

/** POST /api/auth/register */
async function tangHandleRegister(tangReq, tangRes) {
  const tangBody = tangReq.body || {};
  const tangUsername = String(tangBody.username || '').trim();
  const tangPassword = String(tangBody.password || '');
  const tangEmail = String(tangBody.email || '').trim();
  const tangPhone = String(tangBody.phone || '').trim();
  const tangNickname = String(tangBody.nickname || '').trim() || tangUsername;

  if (!/^[A-Za-z][A-Za-z0-9_]{3,19}$/.test(tangUsername)) {
    return tangFail(tangRes, 400, '用户名需以字母开头，4~20 位字母、数字或下划线');
  }
  if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d_@#.]{6,20}$/.test(tangPassword)) {
    return tangFail(tangRes, 400, '密码需 6~20 位，且同时包含字母与数字');
  }
  if (tangEmail && !/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(tangEmail)) {
    return tangFail(tangRes, 400, '邮箱格式不正确');
  }
  if (tangPhone && !/^1[3-9]\d{9}$/.test(tangPhone)) {
    return tangFail(tangRes, 400, '手机号格式不正确');
  }

  const tangExists = await tangFindUserByUsername(tangUsername);
  if (tangExists) {
    return tangFail(tangRes, 400, '该用户名已被注册');
  }

  const tangHash = await bcrypt.hash(tangPassword, 10);
  const tangUserId = await tangCreateUser({
    username: tangUsername,
    password: tangHash,
    nickname: tangNickname,
    email: tangEmail,
    phone: tangPhone
  });
  const tangUser = await tangFindUserById(tangUserId);
  return tangOk(tangRes, { user: tangUser }, '注册成功，请登录');
}

/** POST /api/auth/login */
async function tangHandleLogin(tangReq, tangRes) {
  const tangBody = tangReq.body || {};
  const tangUsername = String(tangBody.username || '').trim();
  const tangPassword = String(tangBody.password || '');

  if (!tangUsername || !tangPassword) {
    return tangFail(tangRes, 400, '请输入用户名与密码');
  }

  const tangCaptchaError = tangVerifyCaptcha(tangBody.captchaId, tangBody.captchaCode);
  if (tangCaptchaError) {
    return tangFail(tangRes, 400, tangCaptchaError);
  }

  const tangUser = await tangFindUserByUsername(tangUsername);
  if (!tangUser) {
    return tangFail(tangRes, 400, '用户名或密码错误');
  }
  if (tangUser.status !== 1) {
    return tangFail(tangRes, 403, '该账号已被禁用，请联系管理员');
  }

  const tangMatched = await bcrypt.compare(tangPassword, tangUser.password);
  if (!tangMatched) {
    return tangFail(tangRes, 400, '用户名或密码错误');
  }

  const tangToken = tangSignToken(tangUser);
  const tangSafeUser = {
    id: tangUser.id,
    username: tangUser.username,
    nickname: tangUser.nickname,
    email: tangUser.email,
    phone: tangUser.phone,
    role: tangUser.role,
    avatar: tangUser.avatar
  };
  return tangOk(tangRes, { token: tangToken, user: tangSafeUser }, '登录成功');
}

module.exports = {
  tangHandleCaptcha,
  tangHandleRegister,
  tangHandleLogin
};
