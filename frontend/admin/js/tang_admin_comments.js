/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 评论审核脚本：状态标签页 + 关键词搜索 + 分页，待审评论可通过 / 拒绝
 * 接口：GET /api/admin/comments、PUT /api/admin/comments/:id/status
 */
(async function tangCommentsPageInit() {
  'use strict';

  const tangUser = await TangAdmin.init('comments');
  if (!tangUser) return;

  const tangState = { page: 1, size: 10, kw: '', status: '' };
  let tangListCount = 0;

  const tangBody = document.getElementById('tangCommentBody');
  const tangPager = document.getElementById('tangCommentPager');
  const tangCount = document.getElementById('tangCommentCount');
  const tangKwInput = document.getElementById('tangCommentKw');
  const tangTabs = document.getElementById('tangCommentTabs');

  /* ---------------- 状态与渲染 ---------------- */

  function tangStatusBadge(tangStatus) {
    if (tangStatus === 1) return TangAdmin.badge('已通过', 'pass');
    if (tangStatus === 2) return TangAdmin.badge('已拒绝', 'reject');
    return TangAdmin.badge('待审核', 'pending');
  }

  function tangRowHtml(tangItem) {
    const tangContent = Tang.escapeHtml(tangItem.content);
    const tangTargetType = tangItem.target_type === 'activity' ? '活动' : '馆藏';
    const tangActions = tangItem.status === 0
      ? `<div class="tang-admin-actions">
          <button type="button" class="tang-admin-link-btn" data-action="1" data-id="${tangItem.id}">
            <i class="tang-icon tang-icon-check"></i>通过
          </button>
          <button type="button" class="tang-admin-link-btn is-danger" data-action="2" data-id="${tangItem.id}">
            <i class="tang-icon tang-icon-close"></i>拒绝
          </button>
        </div>`
      : '<span class="tang-admin-cell-sub">已审核</span>';

    return `
      <tr>
        <td>
          <span class="tang-admin-comment" title="${tangContent}">${tangContent}</span>
        </td>
        <td>
          <span class="tang-admin-cell-title" title="${Tang.escapeHtml(tangItem.target_title || '')}">${Tang.escapeHtml(tangItem.target_title || '已删除内容')}</span>
          <span class="tang-admin-cell-sub">${tangTargetType} #${tangItem.target_id}</span>
        </td>
        <td>
          <span class="tang-admin-cell-title">${Tang.escapeHtml(tangItem.nickname || tangItem.username || '匿名读者')}</span>
          <span class="tang-admin-cell-sub">@${Tang.escapeHtml(tangItem.username || '—')}</span>
        </td>
        <td class="tang-admin-nowrap">${Tang.formatDateTime(tangItem.created_at, true) || '—'}</td>
        <td>${tangStatusBadge(tangItem.status)}</td>
        <td>${tangActions}</td>
      </tr>`;
  }

  function tangEmptyRow(tangText) {
    return `<tr><td colspan="6"><div class="tang-admin-empty">
      <i class="tang-icon tang-icon-chat"></i>${Tang.escapeHtml(tangText)}
    </div></td></tr>`;
  }

  /* ---------------- 数据加载 ---------------- */

  async function tangLoadList() {
    const tangParams = new URLSearchParams();
    tangParams.set('page', tangState.page);
    tangParams.set('size', tangState.size);
    if (tangState.kw) tangParams.set('kw', tangState.kw);
    if (tangState.status !== '') tangParams.set('status', tangState.status);

    tangBody.innerHTML = '<tr><td colspan="6"><div class="tang-admin-loading">数据加载中…</div></td></tr>';

    try {
      const tangData = await Tang.api(`/admin/comments?${tangParams.toString()}`);
      console.log('[tang] 评论列表：', tangData);
      const tangList = tangData.list || [];
      tangListCount = tangList.length;

      if (tangCount) tangCount.textContent = `共 ${tangData.total || 0} 条`;
      tangBody.innerHTML = tangList.length ? tangList.map(tangRowHtml).join('') : tangEmptyRow('当前条件下没有评论');

      Tang.pagination(tangPager, tangData, (tangPage) => {
        tangState.page = tangPage;
        tangLoadList();
      });
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      console.error('[tang] 评论列表加载失败：', tangErr);
      tangBody.innerHTML = tangEmptyRow('数据加载失败，请稍后重试');
      if (tangPager) tangPager.innerHTML = '';
    }
  }

  /* ---------------- 审核操作 ---------------- */

  async function tangReview(tangButton) {
    const tangId = tangButton.dataset.id;
    const tangStatus = Number(tangButton.dataset.action);
    tangButton.disabled = true;

    try {
      await Tang.api(`/admin/comments/${tangId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: tangStatus })
      });
      Tang.toast(tangStatus === 1 ? '评论已通过' : '评论已拒绝', 'success');
      if (tangState.page > 1 && tangListCount <= 1) tangState.page -= 1;
      await tangLoadList();
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      tangButton.disabled = false;
    }
  }

  /* ---------------- 事件 ---------------- */

  tangTabs.addEventListener('click', (tangEvent) => {
    const tangTab = tangEvent.target.closest('.tang-admin-tab');
    if (!tangTab) return;
    tangTabs.querySelectorAll('.tang-admin-tab').forEach((tangItem) => {
      tangItem.classList.toggle('is-active', tangItem === tangTab);
    });
    tangState.status = tangTab.dataset.status;
    tangState.page = 1;
    tangLoadList();
  });

  function tangSearch() {
    tangState.kw = tangKwInput.value.trim();
    tangState.page = 1;
    tangLoadList();
  }

  document.getElementById('tangCommentQuery').addEventListener('click', tangSearch);

  tangKwInput.addEventListener('keydown', (tangEvent) => {
    if (tangEvent.key === 'Enter') {
      tangEvent.preventDefault();
      tangSearch();
    }
  });

  tangBody.addEventListener('click', (tangEvent) => {
    const tangButton = tangEvent.target.closest('[data-action]');
    if (!tangButton || tangButton.disabled) return;
    tangReview(tangButton);
  });

  await tangLoadList();
})();
