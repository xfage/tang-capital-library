/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 登录 / 注册共用脚本
 * 根据页面中是否存在 #tangLoginForm / #tangRegisterForm 决定初始化哪一部分
 */
(function () {
  'use strict';

  Tang.init({ active: '' });

  const TANG_USERNAME_REG = /^[A-Za-z][A-Za-z0-9_]{3,19}$/;
  const TANG_PASSWORD_REG = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d_@#.]{6,20}$/;
  const TANG_EMAIL_REG = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/;
  const TANG_PHONE_REG = /^1[3-9]\d{9}$/;

  /* ---------------- 公共工具 ---------------- */

  /** 读取并解析 URL 中的 redirect 参数 */
  function tangReadRedirect() {
    const tangRaw = Tang.getQuery('redirect');
    if (!tangRaw) return '';
    try {
      return decodeURIComponent(tangRaw);
    } catch (tangErr) {
      return tangRaw;
    }
  }

  /** 写入 / 清除单个字段的错误提示，返回是否通过 */
  function tangShowFieldError(tangInput, tangMessage) {
    if (!tangInput) return false;
    tangInput.classList.toggle('is-error', Boolean(tangMessage));
    const tangErrorNode = document.getElementById(`${tangInput.id}Error`);
    if (tangErrorNode) tangErrorNode.textContent = tangMessage || '';
    return !tangMessage;
  }

  /** 提交按钮 loading 状态切换 */
  function tangSetLoading(tangButton, tangLoading, tangText) {
    if (!tangButton) return;
    if (tangLoading) {
      tangButton.dataset.tangIdleText = tangButton.textContent;
      tangButton.textContent = tangText || '提交中…';
      tangButton.disabled = true;
      return;
    }
    if (tangButton.dataset.tangIdleText) {
      tangButton.textContent = tangButton.dataset.tangIdleText;
    }
    tangButton.disabled = false;
  }

  /* ---------------- 登录页 ---------------- */

  function tangInitLogin() {
    const tangForm = document.getElementById('tangLoginForm');
    if (!tangForm) return;

    const tangUsername = document.getElementById('tangLoginUsername');
    const tangPassword = document.getElementById('tangLoginPassword');
    const tangCaptchaCode = document.getElementById('tangLoginCaptchaCode');
    const tangCaptchaImg = document.getElementById('tangLoginCaptchaImg');
    const tangSubmit = document.getElementById('tangLoginSubmit');
    const tangRedirect = tangReadRedirect();

    const tangToRegister = document.getElementById('tangToRegister');
    if (tangToRegister && tangRedirect) {
      tangToRegister.href = `register.html?redirect=${encodeURIComponent(tangRedirect)}`;
    }

    let tangCaptchaId = '';

    async function tangRefreshCaptcha() {
      try {
        const tangData = await Tang.api('/auth/captcha');
        console.log('[tang] GET /api/auth/captcha 返回：', tangData);
        tangCaptchaId = tangData.captchaId;
        tangCaptchaImg.innerHTML = tangData.svg;
      } catch (tangErr) {
        console.error('[tang] GET /api/auth/captcha 请求异常：', tangErr);
        tangCaptchaId = '';
        tangCaptchaImg.innerHTML = '<span class="tang-captcha-fail">点击重试</span>';
      }
    }

    tangCaptchaImg.addEventListener('click', tangRefreshCaptcha);
    tangCaptchaImg.addEventListener('keydown', (tangEvent) => {
      if (tangEvent.key === 'Enter' || tangEvent.key === ' ') {
        tangEvent.preventDefault();
        tangRefreshCaptcha();
      }
    });
    tangRefreshCaptcha();

    function tangUsernameMessage() {
      const tangValue = tangUsername.value.trim();
      if (!tangValue) return '请输入用户名';
      return TANG_USERNAME_REG.test(tangValue) ? '' : '用户名需以字母开头，4~20 位字母、数字或下划线';
    }

    function tangPasswordMessage() {
      const tangValue = tangPassword.value;
      if (!tangValue) return '请输入密码';
      // 登录只校验长度：后端登录不限制密码字符组成，需兼容 123456 等演示账号
      return tangValue.length >= 6 && tangValue.length <= 20 ? '' : '密码长度需为 6~20 位';
    }

    function tangCaptchaMessage() {
      return tangCaptchaCode.value.trim().length === 4 ? '' : '请输入 4 位图形验证码';
    }

    tangUsername.addEventListener('blur', () => tangShowFieldError(tangUsername, tangUsernameMessage()));
    tangPassword.addEventListener('blur', () => tangShowFieldError(tangPassword, tangPasswordMessage()));
    tangCaptchaCode.addEventListener('blur', () => tangShowFieldError(tangCaptchaCode, tangCaptchaMessage()));

    tangForm.addEventListener('submit', async (tangEvent) => {
      tangEvent.preventDefault();

      const tangUsernameOk = tangShowFieldError(tangUsername, tangUsernameMessage());
      const tangPasswordOk = tangShowFieldError(tangPassword, tangPasswordMessage());
      const tangCaptchaOk = tangShowFieldError(tangCaptchaCode, tangCaptchaMessage());
      if (!tangUsernameOk) {
        tangUsername.focus();
        return;
      }
      if (!tangPasswordOk) {
        tangPassword.focus();
        return;
      }
      if (!tangCaptchaOk) {
        tangCaptchaCode.focus();
        return;
      }

      tangSetLoading(tangSubmit, true, '登录中…');
      try {
        const tangData = await Tang.api('/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            username: tangUsername.value.trim(),
            password: tangPassword.value,
            captchaId: tangCaptchaId,
            captchaCode: tangCaptchaCode.value.trim()
          })
        });
        console.log('[tang] POST /api/auth/login 返回：', tangData);
        Tang.setToken(tangData.token);
        Tang.setUser(tangData.user);
        Tang.toast('登录成功，正在跳转…', 'success');
        setTimeout(() => {
          window.location.href = tangRedirect || 'profile.html';
        }, 500);
      } catch (tangErr) {
        console.error('[tang] POST /api/auth/login 失败：', tangErr);
        Tang.toast(tangErr.message, 'error');
        tangCaptchaCode.value = '';
        tangShowFieldError(tangCaptchaCode, '');
        tangRefreshCaptcha();
      } finally {
        tangSetLoading(tangSubmit, false);
      }
    });
  }

  /* ---------------- 注册页 ---------------- */

  function tangInitRegister() {
    const tangForm = document.getElementById('tangRegisterForm');
    if (!tangForm) return;

    const tangUsername = document.getElementById('tangRegUsername');
    const tangNickname = document.getElementById('tangRegNickname');
    const tangPassword = document.getElementById('tangRegPassword');
    const tangConfirm = document.getElementById('tangRegConfirm');
    const tangEmail = document.getElementById('tangRegEmail');
    const tangPhone = document.getElementById('tangRegPhone');
    const tangSubmit = document.getElementById('tangRegisterSubmit');
    const tangRedirect = tangReadRedirect();

    const tangToLogin = document.getElementById('tangToLogin');
    if (tangToLogin && tangRedirect) {
      tangToLogin.href = `login.html?redirect=${encodeURIComponent(tangRedirect)}`;
    }

    function tangUsernameMessage() {
      const tangValue = tangUsername.value.trim();
      if (!tangValue) return '请输入用户名';
      return TANG_USERNAME_REG.test(tangValue) ? '' : '用户名需以字母开头，4~20 位字母、数字或下划线';
    }

    function tangNicknameMessage() {
      const tangValue = tangNickname.value.trim();
      if (!tangValue) return '请输入昵称';
      return tangValue.length >= 2 && tangValue.length <= 20 ? '' : '昵称长度需为 2~20 个字符';
    }

    function tangPasswordMessage() {
      const tangValue = tangPassword.value;
      if (!tangValue) return '请输入密码';
      return TANG_PASSWORD_REG.test(tangValue) ? '' : '密码需 6~20 位，且同时包含字母与数字';
    }

    function tangConfirmMessage() {
      const tangValue = tangConfirm.value;
      if (!tangValue) return '请再次输入密码';
      return tangValue === tangPassword.value ? '' : '两次输入的密码不一致';
    }

    function tangEmailMessage() {
      const tangValue = tangEmail.value.trim();
      if (!tangValue) return '';
      return TANG_EMAIL_REG.test(tangValue) ? '' : '邮箱格式不正确';
    }

    function tangPhoneMessage() {
      const tangValue = tangPhone.value.trim();
      if (!tangValue) return '';
      return TANG_PHONE_REG.test(tangValue) ? '' : '手机号格式不正确';
    }

    const tangRuleList = [
      { input: tangUsername, message: tangUsernameMessage },
      { input: tangNickname, message: tangNicknameMessage },
      { input: tangPassword, message: tangPasswordMessage },
      { input: tangConfirm, message: tangConfirmMessage },
      { input: tangEmail, message: tangEmailMessage },
      { input: tangPhone, message: tangPhoneMessage }
    ];

    tangRuleList.forEach((tangRule) => {
      tangRule.input.addEventListener('blur', () => {
        tangShowFieldError(tangRule.input, tangRule.message());
      });
      tangRule.input.addEventListener('input', () => {
        if (tangRule.input.classList.contains('is-error')) {
          tangShowFieldError(tangRule.input, tangRule.message());
        }
      });
    });

    // 修改密码时同步校正“确认密码”的提示
    tangPassword.addEventListener('input', () => {
      if (tangConfirm.classList.contains('is-error')) {
        tangShowFieldError(tangConfirm, tangConfirmMessage());
      }
    });

    tangForm.addEventListener('submit', async (tangEvent) => {
      tangEvent.preventDefault();

      let tangFirstInvalid = null;
      tangRuleList.forEach((tangRule) => {
        const tangOk = tangShowFieldError(tangRule.input, tangRule.message());
        if (!tangOk && !tangFirstInvalid) tangFirstInvalid = tangRule.input;
      });
      if (tangFirstInvalid) {
        tangFirstInvalid.focus();
        return;
      }

      tangSetLoading(tangSubmit, true, '注册中…');
      try {
        const tangData = await Tang.api('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            username: tangUsername.value.trim(),
            password: tangPassword.value,
            email: tangEmail.value.trim(),
            phone: tangPhone.value.trim(),
            nickname: tangNickname.value.trim()
          })
        });
        console.log('[tang] POST /api/auth/register 返回：', tangData);
        Tang.toast('注册成功，1 秒后跳转登录页', 'success');
        setTimeout(() => {
          window.location.href = tangRedirect
            ? `login.html?redirect=${encodeURIComponent(tangRedirect)}`
            : 'login.html';
        }, 1000);
      } catch (tangErr) {
        console.error('[tang] POST /api/auth/register 失败：', tangErr);
        Tang.toast(tangErr.message, 'error');
        tangSetLoading(tangSubmit, false);
      }
    });
  }

  tangInitLogin();
  tangInitRegister();
})();
