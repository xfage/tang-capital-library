/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 全站搜索页脚本：关键词高亮、分类切换、活动与馆藏结果渲染
 * 依赖：js/tang_common.js（window.Tang）
 */
(function () {
  'use strict';

  Tang.init({ active: 'search' });

  const TANG_HOT_KEYWORDS = ['北京', '红楼梦', '讲座', '古籍', '中轴线', '少儿阅读'];
  const TANG_TYPE_TEXT = { all: '全部', activity: '活动讲座', book: '馆藏图书' };

  const tangForm = document.getElementById('tangSearchForm');
  const tangInput = document.getElementById('tangSearchInput');
  const tangTabs = document.getElementById('tangSearchTabs');
  const tangResult = document.getElementById('tangSearchResult');

  /** 页面状态：关键词与当前分类，初始值取地址栏参数 */
  const tangState = {
    kw: String(Tang.getQuery('kw') || '').trim(),
    type: ['all', 'activity', 'book'].includes(Tang.getQuery('type')) ? Tang.getQuery('type') : 'all'
  };

  /* ---------------- 关键词高亮 ---------------- */

  function tangEscapeRegExp(tangText) {
    return String(tangText).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /** 先整体转义再匹配关键词，避免把用户输入当作 HTML 执行（XSS） */
  function tang_highlight(tangText, tangKw) {
    const tangSafeText = Tang.escapeHtml(tangText);
    const tangSafeKey = Tang.escapeHtml(String(tangKw || '').trim());
    if (!tangSafeKey) return tangSafeText;
    const tangRegExp = new RegExp(tangEscapeRegExp(tangSafeKey), 'gi');
    return tangSafeText.replace(tangRegExp, (tangMatch) => `<span class="tang-highlight">${tangMatch}</span>`);
  }

  /* ---------------- 状态与地址栏同步 ---------------- */

  function tangSyncTabs() {
    if (!tangTabs) return;
    tangTabs.classList.toggle('tang-hidden', !tangState.kw);
    tangTabs.querySelectorAll('button').forEach((tangButton) => {
      tangButton.classList.toggle('is-active', tangButton.dataset.type === tangState.type);
    });
  }

  function tangUpdateUrl() {
    const tangQuery = `kw=${encodeURIComponent(tangState.kw)}&type=${encodeURIComponent(tangState.type)}`;
    window.history.replaceState(null, '', `${window.location.pathname}?${tangQuery}`);
  }

  /* ---------------- 结果卡片 ---------------- */

  function tangActivityCard(tangItem) {
    return `
      <a class="tang-card" href="activity_detail.html?id=${tangItem.id}">
        <div class="tang-card-cover">
          <span class="tang-card-tag">${Tang.escapeHtml(tangItem.category_name || '活动')}</span>
          <img src="${Tang.escapeHtml(tangItem.cover || 'images/tang_cover_reading.svg')}" alt="${Tang.escapeHtml(tangItem.title)}">
        </div>
        <div class="tang-card-body">
          <h3 class="tang-card-title">${tang_highlight(tangItem.title, tangState.kw)}</h3>
          <p class="tang-card-summary">${tang_highlight(tangItem.summary, tangState.kw)}</p>
          <div class="tang-card-meta">
            <span><i class="tang-icon tang-icon-calendar"></i>${Tang.formatDateTime(tangItem.start_time)}</span>
            <span><i class="tang-icon tang-icon-location"></i>${tang_highlight(tangItem.location, tangState.kw)}</span>
          </div>
        </div>
      </a>`;
  }

  function tangBookCard(tangItem) {
    return `
      <a class="tang-book-card" href="book_detail.html?id=${tangItem.id}">
        <div class="tang-book-card-cover">
          <img src="${Tang.escapeHtml(tangItem.cover || 'images/tang_cover_book1.svg')}" alt="${Tang.escapeHtml(tangItem.title)}">
        </div>
        <div class="tang-book-card-body">
          <h3>${tang_highlight(tangItem.title, tangState.kw)}</h3>
          <span class="tang-text-muted">${tang_highlight(tangItem.author, tangState.kw)}</span>
          <div class="tang-book-foot">
            <span class="${tangItem.available ? 'tang-available' : 'tang-unavailable'}">${tangItem.available ? '可借阅' : '已借出'}</span>
            <span class="tang-text-muted">${Tang.escapeHtml(tangItem.category_name || '馆藏图书')}</span>
          </div>
        </div>
      </a>`;
  }

  /* ---------------- 结果分区 ---------------- */

  function tangActivitySection(tangData) {
    const tangBody = tangData.list.length
      ? `<div class="tang-card-grid">${tangData.list.map(tangActivityCard).join('')}</div>`
      : `<div class="tang-empty">
           <i class="tang-icon tang-icon-calendar"></i>
           <p>活动讲座中没有找到与「${Tang.escapeHtml(tangState.kw)}」相关的内容</p>
         </div>`;
    return `
      <section class="tang-section tang-reveal">
        <div class="tang-section-head">
          <h2 class="tang-section-title">活动讲座<span class="tang-section-sub">命中 ${tangData.total} 条</span></h2>
          <a class="tang-more" href="activities.html">前往活动栏目<i class="tang-icon tang-icon-arrow"></i></a>
        </div>
        ${tangBody}
      </section>`;
  }

  function tangBookSection(tangData) {
    const tangBody = tangData.list.length
      ? `<div class="tang-book-grid">${tangData.list.map(tangBookCard).join('')}</div>`
      : `<div class="tang-empty">
           <i class="tang-icon tang-icon-book"></i>
           <p>馆藏图书中没有找到与「${Tang.escapeHtml(tangState.kw)}」相关的内容</p>
         </div>`;
    return `
      <section class="tang-section tang-reveal">
        <div class="tang-section-head">
          <h2 class="tang-section-title">馆藏图书<span class="tang-section-sub">命中 ${tangData.total} 条</span></h2>
          <a class="tang-more" href="books.html">前往馆藏栏目<i class="tang-icon tang-icon-arrow"></i></a>
        </div>
        ${tangBody}
      </section>`;
  }

  function tangMoreNote(tangData) {
    return `
      <div class="tang-panel tang-search-more tang-reveal">
        <p>共 ${tangData.total} 条结果，可前往对应栏目查看更多（每类最多展示 10 条）。</p>
        <div class="tang-search-more-actions">
          <a class="tang-btn tang-btn-ghost tang-btn-sm" href="activities.html">浏览全部活动讲座</a>
          <a class="tang-btn tang-btn-ghost tang-btn-sm" href="books.html">浏览全部馆藏图书</a>
        </div>
      </div>`;
  }

  /* ---------------- 各种页面状态 ---------------- */

  function tangHotButtons() {
    return TANG_HOT_KEYWORDS.map((tangWord) => (
      `<button type="button" data-kw="${Tang.escapeHtml(tangWord)}">${Tang.escapeHtml(tangWord)}</button>`
    )).join('');
  }

  function tangBindHot() {
    tangResult.querySelectorAll('[data-kw]').forEach((tangButton) => {
      tangButton.addEventListener('click', () => {
        tangState.kw = tangButton.dataset.kw;
        tangState.type = 'all';
        tangInput.value = tangState.kw;
        tangDoSearch();
      });
    });
  }

  function tangRenderGuide() {
    tangResult.innerHTML = `
      <section class="tang-search-guide">
        <h2>输入关键词开始检索</h2>
        <p class="tang-text-muted">支持按活动标题、简介、地点与馆藏书名、作者、出版社匹配，也可以直接点击下面的热门搜索词。</p>
        <div class="tang-search-hot">${tangHotButtons()}</div>
      </section>`;
    tangBindHot();
  }

  function tangRenderLoading() {
    tangResult.innerHTML = `
      <div class="tang-search-summary">正在检索「${Tang.escapeHtml(tangState.kw)}」…</div>
      <div class="tang-card-grid" style="margin-top:20px">
        <div class="tang-skeleton"></div>
        <div class="tang-skeleton"></div>
        <div class="tang-skeleton"></div>
      </div>`;
  }

  function tangRenderEmpty() {
    tangResult.innerHTML = `
      <div class="tang-empty tang-search-empty">
        <i class="tang-icon tang-icon-search"></i>
        <p>没有找到与「${Tang.escapeHtml(tangState.kw)}」相关的内容</p>
        <p class="tang-text-muted">可以更换关键词，或从下面的热门搜索开始</p>
        <div class="tang-search-hot">${tangHotButtons()}</div>
      </div>`;
    tangBindHot();
  }

  function tangRenderError(tangMessage) {
    tangResult.innerHTML = `
      <div class="tang-empty">
        <i class="tang-icon tang-icon-search"></i>
        <p>${Tang.escapeHtml(tangMessage)}</p>
      </div>`;
  }

  function tangRenderResult(tangData) {
    if (!tangData.total) {
      tangRenderEmpty();
      return;
    }

    let tangHtml = `<div class="tang-search-summary">共 <strong>${tangData.total}</strong> 条与「<strong>${Tang.escapeHtml(tangState.kw)}</strong>」相关的结果`;
    if (tangState.type === 'all') {
      tangHtml += `（活动讲座 ${tangData.activities.total} 条 · 馆藏图书 ${tangData.books.total} 条）`;
    }
    tangHtml += '</div>';

    if (tangState.type === 'all' || tangState.type === 'activity') {
      tangHtml += tangActivitySection(tangData.activities);
    }
    if (tangState.type === 'all' || tangState.type === 'book') {
      tangHtml += tangBookSection(tangData.books);
    }
    tangHtml += tangMoreNote(tangData);

    tangResult.innerHTML = tangHtml;
    Tang.reveal();
  }

  /* ---------------- 发起检索 ---------------- */

  async function tangDoSearch() {
    tangSyncTabs();

    if (!tangState.kw) {
      tangRenderGuide();
      return;
    }

    tangUpdateUrl();
    tangRenderLoading();

    try {
      const tangData = await Tang.api(`/search?kw=${encodeURIComponent(tangState.kw)}&type=${encodeURIComponent(tangState.type)}`);
      console.log('全站搜索结果', tangData);
      tangRenderResult(tangData);
    } catch (tangErr) {
      console.error('全站搜索失败', tangErr);
      tangRenderError(tangErr.message);
      Tang.toast(tangErr.message, 'error');
    }
  }

  /* ---------------- 事件绑定 ---------------- */

  tangForm.addEventListener('submit', (tangEvent) => {
    tangEvent.preventDefault();
    const tangKw = tangInput.value.trim();
    if (!tangKw) {
      tangState.kw = '';
      window.history.replaceState(null, '', window.location.pathname);
      tangSyncTabs();
      tangRenderGuide();
      Tang.toast('请输入搜索关键词', 'info');
      return;
    }
    tangState.kw = tangKw;
    tangState.type = 'all';
    tangInput.value = tangKw;
    tangDoSearch();
  });

  tangTabs.querySelectorAll('button').forEach((tangButton) => {
    tangButton.addEventListener('click', () => {
      const tangNextType = tangButton.dataset.type;
      if (tangNextType === tangState.type || !TANG_TYPE_TEXT[tangNextType]) return;
      tangState.type = tangNextType;
      tangDoSearch();
    });
  });

  /* ---------------- 初始化：有关键词直接检索，否则展示引导 ---------------- */

  tangInput.value = tangState.kw;
  tangSyncTabs();
  if (tangState.kw) {
    tangDoSearch();
  } else {
    tangRenderGuide();
  }
})();
