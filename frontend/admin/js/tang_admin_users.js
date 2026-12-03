/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 用户管理脚本：关键词 / 角色筛选、分页、角色下拉与状态开关保存（仅 admin）
 * 接口：GET /api/admin/users、PUT /api/admin/users/:id
 */
(async function tangUsersPageInit() {
  'use strict';

  const tangUser = await TangAdmin.init('users');
  if (!tangUser) return;

  const tangState = { page: 1, size: 10, kw: '', role: '' };
  const tangCurrentId = tangUser.id;

  const tangBody = document.getElementById('tangUserBody');
  const tangPager = document.getElementById('tangUserPager');
  const tangCount = document.getElementById('tangUserCount');
  const tangKwInput = document.getElementById('tangUserKw');
  const tangRoleSelect = document.getElementById('tangUserRole');

  if (tangUser.role !== 'admin') {
    tangBody.innerHTML = `<tr><td colspan="8"><div class="tang-admin-empty">
      <i class="tang-icon tang-icon-user"></i>用户管理仅系统管理员可访问，当前账号为${TangAdmin.roleName(tangUser.role)}
    </div></td></tr>`;
    document.querySelectorAll('.tang-admin-toolbar .tang-input, .tang-admin-toolbar .tang-select, .tang-admin-toolbar .tang-btn')
      .forEach((tangNode) => {
        tangNode.disabled = true;
      });
    return;
  }

  /* ---------------- 行渲染 ---------------- */

  function tangRowHtml(tangItem) {
    const tangIsSelf = tangItem.id === tangCurrentId;
    const tangDisabled = tangIsSelf ? 'disabled' : '';
    const tangRoleOptions = ['admin', 'editor', 'user']
      .map((tangRole) => `<option value="${tangRole}" ${tangItem.role === tangRole ? 'selected' : ''}>${TangAdmin.roleName(tangRole)}</option>`)
      .join('');

    return `
      <tr data-id="${tangItem.id}">
        <td>
          <span class="tang-admin-cell-title" title="${Tang.escapeHtml(tangItem.username)}">${Tang.escapeHtml(tangItem.username)}</span>
          <span class="tang-admin-cell-sub">#${tangItem.id}${tangIsSelf ? ' · 当前登录账号' : ''}</span>
        </td>
        <td>${Tang.escapeHtml(tangItem.nickname || '—')}</td>
        <td>${Tang.escapeHtml(tangItem.email || '—')}</td>
        <td class="tang-admin-nowrap">${Tang.escapeHtml(tangItem.phone || '—')}</td>
        <td>
          <select class="tang-select tang-admin-select-sm" data-role ${tangDisabled} aria-label="角色">${tangRoleOptions}</select>
        </td>
        <td>
          <label class="tang-admin-switch">
            <input type="checkbox" data-status ${tangItem.status === 1 ? 'checked' : ''} ${tangDisabled} aria-label="账号状态">
            <span class="tang-admin-switch-track"></span>
          </label>
        </td>
        <td class="tang-admin-nowrap">${Tang.formatDateTime(tangItem.created_at, true) || '—'}</td>
        <td>
          <button type="button" class="tang-btn tang-btn-sm tang-btn-plain" data-save ${tangDisabled}>保存</button>
        </td>
      </tr>`;
  }

  function tangEmptyRow(tangText) {
    return `<tr><td colspan="8"><div class="tang-admin-empty">
      <i class="tang-icon tang-icon-user"></i>${Tang.escapeHtml(tangText)}
    </div></td></tr>`;
  }

  /* ---------------- 数据加载 ---------------- */

  async function tangLoadList() {
    const tangParams = new URLSearchParams();
    tangParams.set('page', tangState.page);
    tangParams.set('size', tangState.size);
    if (tangState.kw) tangParams.set('kw', tangState.kw);
    if (tangState.role) tangParams.set('role', tangState.role);

    tangBody.innerHTML = '<tr><td colspan="8"><div class="tang-admin-loading">数据加载中…</div></td></tr>';

    try {
      const tangData = await Tang.api(`/admin/users?${tangParams.toString()}`);
      console.log('[tang] 用户列表：', tangData);
      const tangList = tangData.list || [];

      if (tangCount) tangCount.textContent = `共 ${tangData.total || 0} 条`;
      tangBody.innerHTML = tangList.length ? tangList.map(tangRowHtml).join('') : tangEmptyRow('没有符合条件的用户');

      Tang.pagination(tangPager, tangData, (tangPage) => {
        tangState.page = tangPage;
        tangLoadList();
      });
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      console.error('[tang] 用户列表加载失败：', tangErr);
      tangBody.innerHTML = tangEmptyRow('数据加载失败，请稍后重试');
      if (tangPager) tangPager.innerHTML = '';
    }
  }

  /* ---------------- 保存 ---------------- */

  async function tangSaveRow(tangButton) {
    const tangRow = tangButton.closest('tr');
    if (!tangRow) return;
    const tangId = tangRow.dataset.id;
    const tangRole = tangRow.querySelector('[data-role]').value;
    const tangStatus = tangRow.querySelector('[data-status]').checked ? 1 : 0;

    tangButton.disabled = true;
    const tangOriginalText = tangButton.textContent;
    tangButton.textContent = '保存中…';

    try {
      await Tang.api(`/admin/users/${tangId}`, {
        method: 'PUT',
        body: JSON.stringify({ role: tangRole, status: tangStatus })
      });
      Tang.toast('用户信息已更新', 'success');
      await tangLoadList();
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      tangButton.disabled = false;
      tangButton.textContent = tangOriginalText;
    }
  }

  /* ---------------- 事件 ---------------- */

  function tangApplyFilter() {
    tangState.page = 1;
    tangState.kw = tangKwInput.value.trim();
    tangState.role = tangRoleSelect.value;
    tangLoadList();
  }

  document.getElementById('tangUserQuery').addEventListener('click', tangApplyFilter);

  document.getElementById('tangUserReset').addEventListener('click', () => {
    tangKwInput.value = '';
    tangRoleSelect.value = '';
    tangApplyFilter();
  });

  tangKwInput.addEventListener('keydown', (tangEvent) => {
    if (tangEvent.key === 'Enter') {
      tangEvent.preventDefault();
      tangApplyFilter();
    }
  });

  tangRoleSelect.addEventListener('change', tangApplyFilter);

  /* 角色或状态变动后点亮“保存”按钮（当前登录账号所在行保持禁用） */
  tangBody.addEventListener('change', (tangEvent) => {
    const tangRow = tangEvent.target.closest('tr');
    if (!tangRow) return;
    const tangRole = tangRow.querySelector('[data-role]');
    if (!tangRole || tangRole.disabled) return;
    const tangSaveBtn = tangRow.querySelector('[data-save]');
    if (tangSaveBtn) tangSaveBtn.disabled = false;
  });

  tangBody.addEventListener('click', (tangEvent) => {
    const tangButton = tangEvent.target.closest('[data-save]');
    if (!tangButton || tangButton.disabled) return;
    tangSaveRow(tangButton);
  });

  await tangLoadList();
})();
