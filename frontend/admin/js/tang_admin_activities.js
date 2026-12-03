/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 活动列表脚本：关键词 / 分类 / 状态筛选、分页、编辑跳转与删除二次确认
 * 数据来源：GET /api/admin/activities
 */
(async function tangActivitiesPageInit() {
  'use strict';

  const tangUser = await TangAdmin.init('activities');
  if (!tangUser) return;

  const tangState = { page: 1, size: 10, kw: '', categoryId: '', status: '' };
  let tangListCount = 0;

  const tangBody = document.getElementById('tangActivityBody');
  const tangPager = document.getElementById('tangActivityPager');
  const tangCount = document.getElementById('tangActivityCount');
  const tangKwInput = document.getElementById('tangActivityKw');
  const tangCategorySelect = document.getElementById('tangActivityCategory');
  const tangStatusSelect = document.getElementById('tangActivityStatus');

  /* ---------------- 分类下拉 ---------------- */

  async function tangLoadCategories() {
    try {
      const tangList = await Tang.api('/admin/categories');
      const tangOptions = (tangList || [])
        .filter((tangItem) => tangItem.type === 'activity')
        .map((tangItem) => `<option value="${tangItem.id}">${Tang.escapeHtml(tangItem.name)}</option>`)
        .join('');
      tangCategorySelect.innerHTML = `<option value="">全部分类</option>${tangOptions}`;
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
    }
  }

  /* ---------------- 列表渲染 ---------------- */

  function tangStatusBadge(tangStatusValue) {
    return tangStatusValue === 1
      ? TangAdmin.badge('已发布', 'publish')
      : TangAdmin.badge('草稿', 'draft');
  }

  function tangRowHtml(tangItem) {
    const tangStart = Tang.formatDateTime(tangItem.start_time, true) || '—';
    const tangEnd = Tang.formatDateTime(tangItem.end_time, true);
    const tangTitle = Tang.escapeHtml(tangItem.title);

    return `
      <tr>
        <td>
          <img class="tang-admin-thumb" src="${TangAdmin.imageUrl(tangItem.cover)}" alt="${tangTitle}封面">
        </td>
        <td>
          <span class="tang-admin-cell-title" title="${tangTitle}">${tangTitle}</span>
          <span class="tang-admin-cell-sub">#${tangItem.id} · 创建于 ${Tang.formatDateTime(tangItem.created_at, true) || '—'}</span>
        </td>
        <td class="tang-admin-nowrap">${Tang.escapeHtml(tangItem.category_name || '未分类')}</td>
        <td class="tang-admin-nowrap">
          <span class="tang-admin-cell-title">${tangStart}</span>
          <span class="tang-admin-cell-sub">${tangEnd ? `至 ${tangEnd}` : '未设置结束时间'}</span>
        </td>
        <td>${Tang.escapeHtml(tangItem.location || '—')}</td>
        <td>${Number(tangItem.views || 0).toLocaleString('zh-CN')}</td>
        <td>${tangStatusBadge(tangItem.status)}</td>
        <td>
          <div class="tang-admin-actions">
            <a class="tang-admin-link-btn" href="activity_form.html?id=${tangItem.id}">
              <i class="tang-icon tang-icon-edit"></i>编辑
            </a>
            <button type="button" class="tang-admin-link-btn is-danger"
              data-delete="${tangItem.id}" data-title="${tangTitle}">
              <i class="tang-icon tang-icon-trash"></i>删除
            </button>
          </div>
        </td>
      </tr>`;
  }

  function tangEmptyRow(tangText) {
    return `<tr><td colspan="8"><div class="tang-admin-empty">
      <i class="tang-icon tang-icon-calendar"></i>${Tang.escapeHtml(tangText)}
    </div></td></tr>`;
  }

  /* ---------------- 数据加载 ---------------- */

  async function tangLoadList() {
    const tangParams = new URLSearchParams();
    tangParams.set('page', tangState.page);
    tangParams.set('size', tangState.size);
    if (tangState.kw) tangParams.set('kw', tangState.kw);
    if (tangState.categoryId) tangParams.set('categoryId', tangState.categoryId);
    if (tangState.status !== '') tangParams.set('status', tangState.status);

    tangBody.innerHTML = '<tr><td colspan="8"><div class="tang-admin-loading">数据加载中…</div></td></tr>';

    try {
      const tangData = await Tang.api(`/admin/activities?${tangParams.toString()}`);
      console.log('[tang] 活动列表：', tangData);
      const tangList = tangData.list || [];
      tangListCount = tangList.length;

      if (tangCount) tangCount.textContent = `共 ${tangData.total || 0} 条`;
      tangBody.innerHTML = tangList.length ? tangList.map(tangRowHtml).join('') : tangEmptyRow('没有符合条件的活动，试试调整筛选条件');

      Tang.pagination(tangPager, tangData, (tangPage) => {
        tangState.page = tangPage;
        tangLoadList();
      });
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      console.error('[tang] 活动列表加载失败：', tangErr);
      tangBody.innerHTML = tangEmptyRow('数据加载失败，请稍后重试');
      if (tangPager) tangPager.innerHTML = '';
    }
  }

  /* ---------------- 事件 ---------------- */

  function tangApplyFilter() {
    tangState.page = 1;
    tangState.kw = tangKwInput.value.trim();
    tangState.categoryId = tangCategorySelect.value;
    tangState.status = tangStatusSelect.value;
    tangLoadList();
  }

  document.getElementById('tangActivityQuery').addEventListener('click', tangApplyFilter);

  document.getElementById('tangActivityReset').addEventListener('click', () => {
    tangKwInput.value = '';
    tangCategorySelect.value = '';
    tangStatusSelect.value = '';
    tangApplyFilter();
  });

  tangKwInput.addEventListener('keydown', (tangEvent) => {
    if (tangEvent.key === 'Enter') {
      tangEvent.preventDefault();
      tangApplyFilter();
    }
  });

  tangCategorySelect.addEventListener('change', tangApplyFilter);
  tangStatusSelect.addEventListener('change', tangApplyFilter);

  tangBody.addEventListener('click', async (tangEvent) => {
    const tangButton = tangEvent.target.closest('[data-delete]');
    if (!tangButton) return;

    const tangId = tangButton.dataset.delete;
    const tangTitle = tangButton.dataset.title;
    const tangOk = await Tang.confirm('删除活动', `确定要删除《${tangTitle}》吗？删除后不可恢复。`);
    if (!tangOk) return;

    tangButton.disabled = true;
    try {
      await Tang.api(`/admin/activities/${tangId}`, { method: 'DELETE' });
      Tang.toast('活动已删除', 'success');
      if (tangState.page > 1 && tangListCount <= 1) tangState.page -= 1;
      await tangLoadList();
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      tangButton.disabled = false;
    }
  });

  await tangLoadCategories();
  await tangLoadList();
})();
