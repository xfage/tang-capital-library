/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 公共脚本：页面布局组件、请求封装、登录态、提示、分页、AI 馆员抽屉
 * 所有页面只需放置 <div id="tang-header"></div> 与 <div id="tang-footer"></div>
 */
(function () {
  'use strict';

  const TANG_API_PREFIX = '/api';
  const TANG_TOKEN_KEY = 'tang_token';
  const TANG_USER_KEY = 'tang_user';
  const TANG_AI_HISTORY_KEY = 'tang_ai_history';

  const TANG_NAV_ITEMS = [
    { key: 'home', text: '首页', href: 'index.html' },
    { key: 'activities', text: '活动讲座', href: 'activities.html' },
    { key: 'books', text: '馆藏推荐', href: 'books.html' },
    { key: 'search', text: '全站搜索', href: 'search.html' },
    { key: 'about', text: '服务指南', href: 'about.html' },
    { key: 'home-mimic', text: '首页（模仿）', href: 'home_mimic.html' }
  ];

  /* ---------------- 登录态与请求 ---------------- */

  function tangGetToken() {
    return localStorage.getItem(TANG_TOKEN_KEY) || '';
  }

  function tangSetToken(tangToken) {
    localStorage.setItem(TANG_TOKEN_KEY, tangToken);
  }

  function tangGetUser() {
    try {
      return JSON.parse(localStorage.getItem(TANG_USER_KEY) || 'null');
    } catch (tangErr) {
      return null;
    }
  }

  function tangSetUser(tangUser) {
    localStorage.setItem(TANG_USER_KEY, JSON.stringify(tangUser || null));
  }

  function tangClearAuth() {
    localStorage.removeItem(TANG_TOKEN_KEY);
    localStorage.removeItem(TANG_USER_KEY);
  }

  /** 跳转登录页，并携带回跳地址 */
  function tangToLogin() {
    const tangCurrent = window.location.pathname.split('/').pop() + window.location.search;
    if (tangCurrent.startsWith('login.html')) return;
    window.location.href = `/login.html?redirect=${encodeURIComponent(tangCurrent)}`;
  }

  /** 统一请求封装：自动带 token、统一解析 code/msg/data、401 跳登录 */
  async function tangFetch(tangPath, tangOptions) {
    const tangOpt = tangOptions || {};
    const tangHeaders = Object.assign({ 'Content-Type': 'application/json' }, tangOpt.headers || {});
    const tangToken = tangGetToken();
    if (tangToken) {
      tangHeaders.Authorization = `Bearer ${tangToken}`;
    }

    let tangResponse;
    try {
      tangResponse = await fetch(`${TANG_API_PREFIX}${tangPath}`, Object.assign({}, tangOpt, { headers: tangHeaders }));
    } catch (tangErr) {
      throw new Error('网络连接失败，请确认后端服务已启动');
    }

    let tangJson;
    try {
      tangJson = await tangResponse.json();
    } catch (tangErr) {
      throw new Error('服务器返回数据格式异常');
    }

    if (tangJson.code === 401) {
      tangClearAuth();
      if (!tangOpt.silent) {
        tangToast('登录已过期，请重新登录', 'error');
        setTimeout(tangToLogin, 600);
      }
      throw new Error(tangJson.msg || '未登录');
    }
    if (tangJson.code !== 0) {
      const tangError = new Error(tangJson.msg || '请求失败');
      tangError.code = tangJson.code;
      console.error(`[tang] ${tangPath} 请求失败：`, tangError.message);
      throw tangError;
    }
    // 按要求将接口数据输出到控制台；登录接口含 token，跳过以避免泄露
    if (!tangPath.startsWith('/auth/login')) {
      console.log(`[tang] ${tangPath}`, tangJson.data);
    }
    return tangJson.data;
  }

  /* ---------------- 基础工具 ---------------- */

  function tangEscapeHtml(tangText) {
    return String(tangText === undefined || tangText === null ? '' : tangText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function tangFormatDateTime(tangText, tangWithYear) {
    if (!tangText) return '';
    const tangRaw = String(tangText).replace('T', ' ');
    const tangDate = tangRaw.slice(0, 10);
    const tangTime = tangRaw.slice(11, 16);
    const [tangYear, tangMonth, tangDay] = tangDate.split('-');
    if (tangWithYear) {
      return `${tangYear}-${tangMonth}-${tangDay} ${tangTime}`.trim();
    }
    return `${tangMonth}月${tangDay}日 ${tangTime}`.trim();
  }

  function tangFormatDay(tangText) {
    if (!tangText) return '';
    return String(tangText).slice(0, 10);
  }

  function tangGetQuery(tangKey) {
    return new URLSearchParams(window.location.search).get(tangKey) || '';
  }

  function tangDebounce(tangFn, tangDelay) {
    let tangTimer = null;
    return function () {
      const tangArgs = arguments;
      clearTimeout(tangTimer);
      tangTimer = setTimeout(() => tangFn.apply(null, tangArgs), tangDelay || 300);
    };
  }

  /* ---------------- 提示与弹窗 ---------------- */

  function tangToast(tangMessage, tangType) {
    let tangWrap = document.querySelector('.tang-toast-wrap');
    if (!tangWrap) {
      tangWrap = document.createElement('div');
      tangWrap.className = 'tang-toast-wrap';
      document.body.appendChild(tangWrap);
    }
    const tangItem = document.createElement('div');
    tangItem.className = `tang-toast is-${tangType || 'info'}`;
    tangItem.textContent = tangMessage;
    tangWrap.appendChild(tangItem);
    setTimeout(() => {
      tangItem.style.opacity = '0';
      tangItem.style.transform = 'translateY(-8px)';
      setTimeout(() => tangItem.remove(), 300);
    }, 2600);
  }

  /** 二次确认弹窗，返回 Promise<boolean> */
  function tangConfirm(tangTitle, tangMessage) {
    return new Promise((tangResolve) => {
      const tangMask = document.createElement('div');
      tangMask.className = 'tang-modal-mask is-open';
      tangMask.innerHTML = `
        <div class="tang-modal" role="dialog" aria-modal="true">
          <div class="tang-modal-head">${tangEscapeHtml(tangTitle || '操作确认')}</div>
          <div class="tang-modal-body">${tangEscapeHtml(tangMessage || '确定执行该操作吗？')}</div>
          <div class="tang-modal-foot">
            <button type="button" class="tang-btn tang-btn-plain tang-btn-sm" data-action="cancel">取消</button>
            <button type="button" class="tang-btn tang-btn-primary tang-btn-sm" data-action="ok">确定</button>
          </div>
        </div>`;
      document.body.appendChild(tangMask);
      const tangClose = (tangResult) => {
        tangMask.remove();
        tangResolve(tangResult);
      };
      tangMask.querySelector('[data-action="cancel"]').addEventListener('click', () => tangClose(false));
      tangMask.querySelector('[data-action="ok"]').addEventListener('click', () => tangClose(true));
      tangMask.addEventListener('click', (tangEvent) => {
        if (tangEvent.target === tangMask) tangClose(false);
      });
    });
  }

  /* ---------------- 分页组件 ---------------- */

  function tangRenderPagination(tangContainer, tangData, tangOnChange) {
    if (!tangContainer) return;
    const tangTotal = tangData.total || 0;
    const tangPage = tangData.page || 1;
    const tangSize = tangData.size || 10;
    const tangPages = Math.max(Math.ceil(tangTotal / tangSize), 1);
    if (tangTotal === 0) {
      tangContainer.innerHTML = '';
      return;
    }

    const tangButtons = [];
    tangButtons.push(`<button type="button" class="tang-page-btn" data-page="${tangPage - 1}" ${tangPage <= 1 ? 'disabled' : ''}>上一页</button>`);

    for (let tangIndex = 1; tangIndex <= tangPages; tangIndex += 1) {
      const tangNear = Math.abs(tangIndex - tangPage) <= 2 || tangIndex === 1 || tangIndex === tangPages;
      if (!tangNear) {
        if (tangButtons[tangButtons.length - 1] !== '<span class="tang-page-total">…</span>') {
          tangButtons.push('<span class="tang-page-total">…</span>');
        }
        continue;
      }
      tangButtons.push(`<button type="button" class="tang-page-btn ${tangIndex === tangPage ? 'is-active' : ''}" data-page="${tangIndex}">${tangIndex}</button>`);
    }

    tangButtons.push(`<button type="button" class="tang-page-btn" data-page="${tangPage + 1}" ${tangPage >= tangPages ? 'disabled' : ''}>下一页</button>`);
    tangButtons.push(`<span class="tang-page-total">共 ${tangTotal} 条 / ${tangPages} 页</span>`);

    tangContainer.innerHTML = tangButtons.join('');
    tangContainer.querySelectorAll('[data-page]').forEach((tangButton) => {
      tangButton.addEventListener('click', () => {
        const tangTargetPage = parseInt(tangButton.dataset.page, 10);
        if (!tangTargetPage || tangTargetPage === tangPage || tangTargetPage < 1 || tangTargetPage > tangPages) return;
        tangOnChange(tangTargetPage);
      });
    });
  }

  /* ---------------- 页头 / 页脚 / 浮动组件 ---------------- */

  function tangBuildHeader(tangActive) {
    const tangUser = tangGetUser();
    const tangNavHtml = TANG_NAV_ITEMS.map((tangItem) => (
      `<a href="${tangItem.href}" class="${tangItem.key === tangActive ? 'is-active' : ''}">${tangItem.text}</a>`
    )).join('');

    const tangUserHtml = tangUser
      ? `<div class="tang-user-area">
          <button type="button" class="tang-user-trigger" id="tangUserTrigger">
            <img src="images/tang_avatar.svg" alt="${tangEscapeHtml(tangUser.nickname)}的头像">
            <span>${tangEscapeHtml(tangUser.nickname)}</span>
          </button>
          <div class="tang-user-menu" id="tangUserMenu">
            <a href="profile.html"><i class="tang-icon tang-icon-user"></i>个人中心</a>
            ${['admin', 'editor'].includes(tangUser.role) ? '<a href="admin/index.html"><i class="tang-icon tang-icon-dashboard"></i>后台管理</a>' : ''}
            <a href="javascript:void(0)" id="tangLogout"><i class="tang-icon tang-icon-logout"></i>退出登录</a>
          </div>
        </div>`
      : `<div class="tang-user-area">
          <a class="tang-btn tang-btn-ghost tang-btn-sm" href="login.html">登录</a>
          <a class="tang-btn tang-btn-primary tang-btn-sm" href="register.html">注册</a>
        </div>`;

    return `
      <div class="tang-topbar">
        <div class="tang-container">
          <div class="tang-topbar-left">
            <span>开馆时间：周二至周日 9:00—17:00</span>
            <span>总服务台：010-6735 8123</span>
          </div>
          <div>
            <a href="about.html">办证指南</a>
            <span> · </span>
            <a href="about.html">交通路线</a>
          </div>
        </div>
      </div>
      <header class="tang-header">
        <div class="tang-container tang-header-main">
          <a class="tang-logo" href="index.html">
            <img src="images/tang_logo.svg" alt="首都图书馆标识">
            <span class="tang-logo-text">
              <span class="tang-logo-title">首都图书馆</span>
              <span class="tang-logo-sub">Capital Library</span>
            </span>
          </a>
          <nav class="tang-nav">${tangNavHtml}</nav>
          <div class="tang-header-tools">
            <form class="tang-search-form" id="tangHeaderSearch">
              <input type="search" name="kw" placeholder="搜索活动、馆藏、讲座…" aria-label="全站搜索">
              <button type="submit" aria-label="搜索"><i class="tang-icon tang-icon-search"></i></button>
            </form>
            ${tangUserHtml}
          </div>
        </div>
      </header>`;
  }

  function tangBuildFooter() {
    return `
      <footer class="tang-footer">
        <div class="tang-container">
          <div class="tang-footer-main">
            <div class="tang-footer-brand">
              <img src="images/tang_logo.svg" alt="首都图书馆标识">
              <div>
                <h4>首都图书馆</h4>
                <p class="tang-footer-desc">以阅读连接城市与生活。本站为《高级网页设计 I》三级项目课程作业，参照首都图书馆官网信息架构与视觉风格实现，非官方站点。</p>
              </div>
            </div>
            <div>
              <h4>读者服务</h4>
              <a href="activities.html">活动讲座</a><br>
              <a href="books.html">馆藏推荐</a><br>
              <a href="profile.html">我的收藏</a><br>
              <a href="about.html">办证指南</a>
            </div>
            <div>
              <h4>快速导航</h4>
              <a href="index.html">首页</a><br>
              <a href="search.html">全站搜索</a><br>
              <a href="login.html">读者登录</a><br>
              <a href="register.html">注册读者卡</a>
            </div>
            <div>
              <h4>联系我们</h4>
              <p>地址：北京市朝阳区东三环南路 88 号</p>
              <p>总服务台：010-6735 8123</p>
              <p>开放时间：周二至周日 9:00—17:00</p>
            </div>
          </div>
          <div class="tang-footer-bottom">
            <span>© <span id="tangYear">2026</span> 首都图书馆（课程模仿项目）· 唐翊斌 24001010303</span>
            <span>本站图片、图标与字体全部本地化，未使用任何 CDN 资源</span>
          </div>
        </div>
      </footer>`;
  }

  function tangBuildAiDrawer() {
    return `
      <button type="button" class="tang-ai-launcher" id="tangAiLauncher">
        <i class="tang-icon tang-icon-spark"></i><span>AI 馆员</span>
      </button>
      <aside class="tang-ai-drawer" id="tangAiDrawer" aria-label="AI 馆员咨询">
        <div class="tang-ai-head">
          <i class="tang-icon tang-icon-chat" style="font-size:22px"></i>
          <div class="tang-ai-head-info">
            <strong>AI 馆员 · 小图</strong>
            <span>基于馆内活动与馆藏资料回答（大模型流式输出）</span>
          </div>
          <button type="button" class="tang-icon-btn" id="tangAiClose" aria-label="关闭">
            <i class="tang-icon tang-icon-close"></i>
          </button>
        </div>
        <div class="tang-ai-body" id="tangAiBody"></div>
        <div class="tang-ai-foot">
          <div class="tang-ai-input-row">
            <textarea id="tangAiInput" rows="1" placeholder="例如：本周有哪些讲座？推荐几本北京历史书"></textarea>
            <button type="button" class="tang-btn tang-btn-primary tang-btn-sm" id="tangAiSend">发送</button>
          </div>
          <div class="tang-ai-foot-tip">
            <span>回答由 AI 生成，请以馆内公告为准</span>
            <button type="button" class="tang-icon-btn" id="tangAiClear" style="font-size:12px;color:#7c7368">清空会话</button>
          </div>
        </div>
      </aside>`;
  }

  /* ---------------- AI 馆员 ---------------- */

  function tangGetAiHistory() {
    try {
      return JSON.parse(localStorage.getItem(TANG_AI_HISTORY_KEY) || '[]');
    } catch (tangErr) {
      return [];
    }
  }

  function tangSaveAiHistory(tangHistory) {
    localStorage.setItem(TANG_AI_HISTORY_KEY, JSON.stringify(tangHistory.slice(-20)));
  }

  function tangFormatAiText(tangText) {
    return tangEscapeHtml(tangText)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/^\s*[-*]\s+/gm, '· ');
  }

  function tangInitAi() {
    const tangDrawer = document.getElementById('tangAiDrawer');
    const tangLauncher = document.getElementById('tangAiLauncher');
    if (!tangDrawer || !tangLauncher) return;

    const tangBody = document.getElementById('tangAiBody');
    const tangInput = document.getElementById('tangAiInput');
    const tangSend = document.getElementById('tangAiSend');

    const tangAppendMessage = (tangRole, tangText) => {
      const tangMsg = document.createElement('div');
      tangMsg.className = `tang-ai-msg is-${tangRole}`;
      tangMsg.innerHTML = tangFormatAiText(tangText);
      tangBody.appendChild(tangMsg);
      tangBody.scrollTop = tangBody.scrollHeight;
      return tangMsg;
    };

    const tangRenderWelcome = () => {
      tangBody.innerHTML = '';
      tangAppendMessage('bot', '你好，我是首都图书馆的 AI 馆员小图。可以问我馆内活动、馆藏位置、开放时间等问题。');
      const tangSuggest = document.createElement('div');
      tangSuggest.className = 'tang-ai-suggest';
      ['本周有哪些讲座？', '推荐几本北京历史相关的书', '图书馆开放时间是什么？'].forEach((tangText) => {
        const tangButton = document.createElement('button');
        tangButton.type = 'button';
        tangButton.textContent = tangText;
        tangButton.addEventListener('click', () => tangSendQuestion(tangText));
        tangSuggest.appendChild(tangButton);
      });
      tangBody.appendChild(tangSuggest);

      tangGetAiHistory().forEach((tangItem) => tangAppendMessage(tangItem.role, tangItem.content));
    };

    const tangRenderSources = (tangSources) => {
      if (!tangSources || !tangSources.length) return;
      const tangWrap = document.createElement('div');
      tangWrap.className = 'tang-ai-sources';
      tangSources.forEach((tangSource) => {
        const tangLink = document.createElement('a');
        tangLink.href = tangSource.type === 'activity'
          ? `activity_detail.html?id=${tangSource.id}`
          : `book_detail.html?id=${tangSource.id}`;
        tangLink.textContent = `《${tangSource.title}》`;
        tangWrap.appendChild(tangLink);
      });
      tangBody.appendChild(tangWrap);
    };

    async function tangSendQuestion(tangQuestionText) {
      const tangQuestion = String(tangQuestionText || '').trim();
      if (!tangQuestion) return;
      if (tangQuestion.length > 300) {
        tangToast('问题请控制在 300 字以内', 'error');
        return;
      }

      tangInput.value = '';
      tangAppendMessage('user', tangQuestion);
      const tangBotMsg = tangAppendMessage('bot', '');
      tangBotMsg.classList.add('tang-typing');

      const tangHistory = tangGetAiHistory();
      const tangPayloadHistory = tangHistory.slice(-6);
      let tangAnswer = '';
      let tangSources = [];

      tangSend.disabled = true;
      try {
        const tangResponse = await fetch(`${TANG_API_PREFIX}/ai/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: tangQuestion, history: tangPayloadHistory })
        });

        if (!tangResponse.ok) {
          const tangJson = await tangResponse.json().catch(() => null);
          throw new Error((tangJson && tangJson.msg) || 'AI 服务暂时不可用');
        }

        const tangReader = tangResponse.body.getReader();
        const tangDecoder = new TextDecoder('utf-8');
        let tangBuffer = '';

        for (;;) {
          // eslint-disable-next-line no-await-in-loop
          const { done, value } = await tangReader.read();
          if (done) break;
          tangBuffer += tangDecoder.decode(value, { stream: true });
          const tangLines = tangBuffer.split('\n');
          tangBuffer = tangLines.pop() || '';
          tangLines.forEach((tangLine) => {
            const tangTrimmed = tangLine.trim();
            if (!tangTrimmed.startsWith('data:')) return;
            const tangRaw = tangTrimmed.slice(5).trim();
            if (!tangRaw || tangRaw === '[DONE]') return;
            try {
              const tangEvent = JSON.parse(tangRaw);
              if (tangEvent.delta) {
                tangAnswer += tangEvent.delta;
                tangBotMsg.innerHTML = tangFormatAiText(tangAnswer);
                tangBody.scrollTop = tangBody.scrollHeight;
              }
              if (tangEvent.sources) tangSources = tangEvent.sources;
            } catch (tangParseErr) {
              // 忽略单行解析异常
            }
          });
        }

        tangBotMsg.classList.remove('tang-typing');
        if (!tangAnswer) {
          tangBotMsg.textContent = '抱歉，暂时没有获取到回答，请稍后再试。';
        }
        tangRenderSources(tangSources);

        const tangNewHistory = tangHistory.concat([
          { role: 'user', content: tangQuestion },
          { role: 'assistant', content: tangAnswer || '（无回答）' }
        ]);
        tangSaveAiHistory(tangNewHistory);
      } catch (tangErr) {
        tangBotMsg.classList.remove('tang-typing');
        tangBotMsg.textContent = `抱歉，${tangErr.message}，请稍后再试。`;
      } finally {
        tangSend.disabled = false;
        tangBody.scrollTop = tangBody.scrollHeight;
      }
    }

    tangLauncher.addEventListener('click', () => {
      tangDrawer.classList.add('is-open');
      if (!tangBody.children.length) tangRenderWelcome();
      setTimeout(() => tangInput.focus(), 300);
    });

    document.getElementById('tangAiClose').addEventListener('click', () => {
      tangDrawer.classList.remove('is-open');
    });

    document.getElementById('tangAiClear').addEventListener('click', () => {
      localStorage.removeItem(TANG_AI_HISTORY_KEY);
      tangRenderWelcome();
      tangToast('会话已清空', 'info');
    });

    tangSend.addEventListener('click', () => tangSendQuestion(tangInput.value));
    tangInput.addEventListener('keydown', (tangEvent) => {
      if (tangEvent.key === 'Enter' && !tangEvent.shiftKey) {
        tangEvent.preventDefault();
        tangSendQuestion(tangInput.value);
      }
    });

    document.querySelectorAll('[data-tang-ai-open]').forEach((tangButton) => {
      tangButton.addEventListener('click', () => tangLauncher.click());
    });
  }

  /* ---------------- 滚动渐显与返回顶部 ---------------- */

  function tangObserveReveal(tangRoot) {
    const tangTargets = (tangRoot || document).querySelectorAll('.tang-reveal:not(.is-visible)');
    if (!tangTargets.length) return;

    if (!('IntersectionObserver' in window)) {
      tangTargets.forEach((tangNode) => tangNode.classList.add('is-visible'));
      return;
    }

    const tangObserver = new IntersectionObserver((tangEntries) => {
      tangEntries.forEach((tangEntry) => {
        if (tangEntry.isIntersecting) {
          tangEntry.target.classList.add('is-visible');
          tangObserver.unobserve(tangEntry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    tangTargets.forEach((tangNode) => tangObserver.observe(tangNode));

    // 兜底：若滚动态未触发（如无头浏览器、极短页面），1.6 秒后直接显示，避免内容不可见
    setTimeout(() => {
      tangTargets.forEach((tangNode) => tangNode.classList.add('is-visible'));
    }, 1600);
  }

  /** 数字滚动：配合 IntersectionObserver 使用 */
  function tangCountUp(tangElement, tangTarget, tangDuration) {
    const tangStart = performance.now();
    const tangFrom = 0;
    const tangTotal = tangDuration || 1400;
    function tangStep(tangNow) {
      const tangProgress = Math.min((tangNow - tangStart) / tangTotal, 1);
      const tangEased = 1 - Math.pow(1 - tangProgress, 3);
      tangElement.textContent = Math.round(tangFrom + (tangTarget - tangFrom) * tangEased).toLocaleString('zh-CN');
      if (tangProgress < 1) requestAnimationFrame(tangStep);
    }
    requestAnimationFrame(tangStep);
  }

  function tangInitBacktop() {
    let tangButton = document.querySelector('.tang-backtop');
    if (!tangButton) {
      tangButton = document.createElement('button');
      tangButton.type = 'button';
      tangButton.className = 'tang-backtop';
      tangButton.setAttribute('aria-label', '返回顶部');
      tangButton.innerHTML = '<i class="tang-icon tang-icon-arrow"></i>';
      document.body.appendChild(tangButton);
      tangButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
    const tangOnScroll = () => {
      if (window.scrollY > 400) {
        tangButton.classList.add('is-visible');
      } else {
        tangButton.classList.remove('is-visible');
      }
    };
    window.addEventListener('scroll', tangOnScroll, { passive: true });
    tangOnScroll();
  }

  /* ---------------- 收藏 ---------------- */

  async function tangToggleFavorite(tangType, tangId, tangButton) {
    if (!tangGetToken()) {
      tangToast('请先登录后再收藏', 'error');
      setTimeout(tangToLogin, 700);
      return;
    }
    const tangFavoriteId = tangButton.dataset.favoriteId;
    tangButton.disabled = true;
    try {
      if (tangFavoriteId) {
        await tangFetch(`/user/favorites/${tangFavoriteId}`, { method: 'DELETE' });
        delete tangButton.dataset.favoriteId;
        tangButton.classList.remove('is-favorite');
        tangButton.innerHTML = '<i class="tang-icon tang-icon-heart"></i>收藏';
        tangToast('已取消收藏', 'info');
      } else {
        const tangResult = await tangFetch('/user/favorites', {
          method: 'POST',
          body: JSON.stringify({ targetType: tangType, targetId: tangId })
        });
        tangButton.dataset.favoriteId = tangResult.id;
        tangButton.classList.add('is-favorite');
        tangButton.innerHTML = '<i class="tang-icon tang-icon-heart"></i>已收藏';
        tangToast('收藏成功', 'success');
      }
    } catch (tangErr) {
      tangToast(tangErr.message, 'error');
    } finally {
      tangButton.disabled = false;
    }
  }

  /* ---------------- 初始化 ---------------- */

  function tangInitCommon(tangOptions) {
    const tangOpt = tangOptions || {};
    const tangHeaderSlot = document.getElementById('tang-header');
    const tangFooterSlot = document.getElementById('tang-footer');
    if (tangHeaderSlot) {
      tangHeaderSlot.innerHTML = tangBuildHeader(tangOpt.active || '');
    }
    if (tangFooterSlot) {
      tangFooterSlot.innerHTML = tangBuildFooter();
    }

    const tangYear = document.getElementById('tangYear');
    if (tangYear) tangYear.textContent = new Date().getFullYear();

    const tangSearchForm = document.getElementById('tangHeaderSearch');
    if (tangSearchForm) {
      tangSearchForm.addEventListener('submit', (tangEvent) => {
        tangEvent.preventDefault();
        const tangKw = tangSearchForm.querySelector('input').value.trim();
        window.location.href = `search.html?kw=${encodeURIComponent(tangKw)}`;
      });
    }

    const tangTrigger = document.getElementById('tangUserTrigger');
    const tangMenu = document.getElementById('tangUserMenu');
    if (tangTrigger && tangMenu) {
      tangTrigger.addEventListener('click', (tangEvent) => {
        tangEvent.stopPropagation();
        tangMenu.classList.toggle('is-open');
      });
      document.addEventListener('click', () => tangMenu.classList.remove('is-open'));
    }

    const tangLogout = document.getElementById('tangLogout');
    if (tangLogout) {
      tangLogout.addEventListener('click', async () => {
        const tangOk = await tangConfirm('退出登录', '确定要退出当前账号吗？');
        if (!tangOk) return;
        tangClearAuth();
        tangToast('已退出登录', 'success');
        setTimeout(() => window.location.reload(), 500);
      });
    }

    if (!document.querySelector('.tang-ai-launcher')) {
      const tangAiWrap = document.createElement('div');
      tangAiWrap.innerHTML = tangBuildAiDrawer();
      while (tangAiWrap.firstChild) document.body.appendChild(tangAiWrap.firstChild);
    }
    tangInitAi();
    tangInitBacktop();
    tangObserveReveal();
    window.addEventListener('load', () => tangObserveReveal());
  }

  window.Tang = {
    api: tangFetch,
    getToken: tangGetToken,
    setToken: tangSetToken,
    getUser: tangGetUser,
    setUser: tangSetUser,
    clearAuth: tangClearAuth,
    toLogin: tangToLogin,
    escapeHtml: tangEscapeHtml,
    formatDateTime: tangFormatDateTime,
    formatDay: tangFormatDay,
    getQuery: tangGetQuery,
    debounce: tangDebounce,
    toast: tangToast,
    confirm: tangConfirm,
    pagination: tangRenderPagination,
    init: tangInitCommon,
    reveal: tangObserveReveal,
    countUp: tangCountUp,
    toggleFavorite: tangToggleFavorite
  };
})();
