/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 活动列表脚本：分类 tab、关键词搜索、分页
 */
(function () {
  'use strict';

  Tang.init({ active: 'activities' });

  const TANG_PAGE_SIZE = 9;
  const tangState = {
    page: Math.max(parseInt(Tang.getQuery('page'), 10) || 1, 1),
    categoryId: parseInt(Tang.getQuery('categoryId'), 10) || 0,
    kw: Tang.getQuery('kw')
  };

  const tangTabs = document.getElementById('tangActivityTabs');
  const tangList = document.getElementById('tangActivityList');
  const tangPager = document.getElementById('tangActivityPager');
  const tangCount = document.getElementById('tangActivityCount');
  const tangForm = document.getElementById('tangActivitySearch');

  /** 同步筛选条件到地址栏，便于刷新与分享 */
  function tangSyncUrl() {
    const tangParams = new URLSearchParams();
    if (tangState.categoryId) tangParams.set('categoryId', tangState.categoryId);
    if (tangState.kw) tangParams.set('kw', tangState.kw);
    if (tangState.page > 1) tangParams.set('page', tangState.page);
    const tangQuery = tangParams.toString();
    history.replaceState(null, '', `activities.html${tangQuery ? `?${tangQuery}` : ''}`);
  }

  function tangCard(tangItem) {
    return `
      <a class="tang-card tang-reveal" href="activity_detail.html?id=${tangItem.id}">
        <div class="tang-card-cover">
          <span class="tang-card-tag">${Tang.escapeHtml(tangItem.category_name || '活动')}</span>
          <img src="${Tang.escapeHtml(tangItem.cover || 'images/tang_cover_reading.svg')}" alt="${Tang.escapeHtml(tangItem.title)}">
        </div>
        <div class="tang-card-body">
          <h3 class="tang-card-title">${Tang.escapeHtml(tangItem.title)}</h3>
          <p class="tang-card-summary">${Tang.escapeHtml(tangItem.summary)}</p>
          <div class="tang-card-meta">
            <span><i class="tang-icon tang-icon-calendar"></i>${Tang.formatDateTime(tangItem.start_time)}</span>
            <span><i class="tang-icon tang-icon-location"></i>${Tang.escapeHtml(tangItem.location)}</span>
          </div>
        </div>
      </a>`;
  }

  async function tangLoadCategories() {
    try {
      const tangCategories = await Tang.api('/categories?type=activity');
      tangCategories.forEach((tangCategory) => {
        const tangButton = document.createElement('button');
        tangButton.type = 'button';
        tangButton.className = `tang-tab ${tangState.categoryId === tangCategory.id ? 'is-active' : ''}`;
        tangButton.dataset.category = String(tangCategory.id);
        tangButton.textContent = tangCategory.name;
        tangTabs.appendChild(tangButton);
      });
      tangTabs.querySelector('[data-category="0"]').classList.toggle('is-active', tangState.categoryId === 0);
      tangTabs.addEventListener('click', (tangEvent) => {
        const tangButton = tangEvent.target.closest('.tang-tab');
        if (!tangButton) return;
        tangTabs.querySelectorAll('.tang-tab').forEach((tangNode) => tangNode.classList.remove('is-active'));
        tangButton.classList.add('is-active');
        tangState.categoryId = parseInt(tangButton.dataset.category, 10) || 0;
        tangState.page = 1;
        tangLoadList();
      });
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
    }
  }

  async function tangLoadList() {
    tangSyncUrl();
    tangList.innerHTML = '<div class="tang-skeleton"></div><div class="tang-skeleton"></div><div class="tang-skeleton"></div>';
    try {
      const tangQuery = new URLSearchParams({
        page: String(tangState.page),
        size: String(TANG_PAGE_SIZE)
      });
      if (tangState.categoryId) tangQuery.set('categoryId', String(tangState.categoryId));
      if (tangState.kw) tangQuery.set('kw', tangState.kw);

      const tangData = await Tang.api(`/activities?${tangQuery.toString()}`);
      tangCount.textContent = tangState.kw
        ? `关键词「${tangState.kw}」共找到 ${tangData.total} 场活动`
        : `共 ${tangData.total} 场活动`;

      if (!tangData.list.length) {
        tangList.innerHTML = `
          <div class="tang-empty" style="grid-column:1/-1">
            <i class="tang-icon tang-icon-calendar"></i>
            <p>暂时没有符合条件的活动，换个分类或关键词试试</p>
          </div>`;
        tangPager.innerHTML = '';
        return;
      }

      tangList.innerHTML = tangData.list.map(tangCard).join('');
      Tang.reveal();
      Tang.pagination(tangPager, tangData, (tangPage) => {
        tangState.page = tangPage;
        tangLoadList();
        window.scrollTo({ top: 320, behavior: 'smooth' });
      });
    } catch (tangErr) {
      tangList.innerHTML = `<div class="tang-empty" style="grid-column:1/-1"><p>${Tang.escapeHtml(tangErr.message)}</p></div>`;
      Tang.toast(tangErr.message, 'error');
    }
  }

  if (tangForm) {
    tangForm.querySelector('input').value = tangState.kw;
    tangForm.addEventListener('submit', (tangEvent) => {
      tangEvent.preventDefault();
      tangState.kw = tangForm.querySelector('input').value.trim();
      tangState.page = 1;
      tangLoadList();
    });
  }

  tangLoadCategories().then(tangLoadList);
})();
