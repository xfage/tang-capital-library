/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 操作日志脚本：只读列表 + 关键词搜索 + 分页（仅 admin）
 * 接口：GET /api/admin/logs
 */
(async function tangLogsPageInit() {
  'use strict';

  const tangUser = await TangAdmin.init('logs');
  if (!tangUser) return;

  const tangState = { page: 1, size: 10, kw: '' };

  const tangBody = document.getElementById('tangLogBody');
  const tangPager = document.getElementById('tangLogPager');
  const tangCount = document.getElementById('tangLogCount');
  const tangKwInput = document.getElementById('tangLogKw');

  if (tangUser.role !== 'admin') {
    tangBody.innerHTML = `<tr><td colspan="6"><div class="tang-admin-empty">
      <i class="tang-icon tang-icon-clock"></i>操作日志仅系统管理员可访问，当前账号为${TangAdmin.roleName(tangUser.role)}
    </div></td></tr>`;
    document.querySelectorAll('.tang-admin-toolbar .tang-input, .tang-admin-toolbar .tang-btn')
      .forEach((tangNode) => {
        tangNode.disabled = true;
      });
    return;
  }

  /* ---------------- 列表渲染 ---------------- */

  function tangRowHtml(tangItem) {
    return `
      <tr>
        <td class="tang-admin-nowrap">${Tang.formatDateTime(tangItem.created_at, true) || '—'}</td>
        <td class="tang-admin-nowrap">${Tang.escapeHtml(tangItem.username || '—')}</td>
        <td class="tang-admin-nowrap">${TangAdmin.badge(tangItem.action || '未知动作', 'editor')}</td>
        <td class="tang-admin-nowrap">${Tang.escapeHtml(tangItem.target || '—')}</td>
        <td>
          <span class="tang-admin-cell-title" title="${Tang.escapeHtml(tangItem.detail || '')}">${Tang.escapeHtml(tangItem.detail || '—')}</span>
        </td>
        <td class="tang-admin-nowrap">${Tang.escapeHtml(tangItem.ip || '—')}</td>
      </tr>`;
  }

  function tangEmptyRow(tangText) {
    return `<tr><td colspan="6"><div class="tang-admin-empty">
      <i class="tang-icon tang-icon-clock"></i>${Tang.escapeHtml(tangText)}
    </div></td></tr>`;
  }

  /* ---------------- 数据加载 ---------------- */

  async function tangLoadList() {
    const tangParams = new URLSearchParams();
    tangParams.set('page', tangState.page);
    tangParams.set('size', tangState.size);
    if (tangState.kw) tangParams.set('kw', tangState.kw);

    tangBody.innerHTML = '<tr><td colspan="6"><div class="tang-admin-loading">数据加载中…</div></td></tr>';

    try {
      const tangData = await Tang.api(`/admin/logs?${tangParams.toString()}`);
      console.log('[tang] 操作日志：', tangData);
      const tangList = tangData.list || [];

      if (tangCount) tangCount.textContent = `共 ${tangData.total || 0} 条`;
      tangBody.innerHTML = tangList.length ? tangList.map(tangRowHtml).join('') : tangEmptyRow('暂无操作日志');

      Tang.pagination(tangPager, tangData, (tangPage) => {
        tangState.page = tangPage;
        tangLoadList();
      });
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      console.error('[tang] 操作日志加载失败：', tangErr);
      tangBody.innerHTML = tangEmptyRow('数据加载失败，请稍后重试');
      if (tangPager) tangPager.innerHTML = '';
    }
  }

  /* ---------------- 事件 ---------------- */

  function tangSearch() {
    tangState.kw = tangKwInput.value.trim();
    tangState.page = 1;
    tangLoadList();
  }

  document.getElementById('tangLogQuery').addEventListener('click', tangSearch);

  document.getElementById('tangLogReset').addEventListener('click', () => {
    tangKwInput.value = '';
    tangSearch();
  });

  tangKwInput.addEventListener('keydown', (tangEvent) => {
    if (tangEvent.key === 'Enter') {
      tangEvent.preventDefault();
      tangSearch();
    }
  });

  await tangLoadList();
})();
