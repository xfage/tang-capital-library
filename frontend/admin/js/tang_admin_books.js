/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 馆藏列表脚本：关键词 / 分类 / 状态筛选、分页、编辑跳转与删除二次确认
 * 数据来源：GET /api/admin/books
 */
(async function tangBooksPageInit() {
  'use strict';

  const tangUser = await TangAdmin.init('books');
  if (!tangUser) return;

  const tangState = { page: 1, size: 10, kw: '', categoryId: '', status: '' };
  let tangListCount = 0;

  const tangBody = document.getElementById('tangBookBody');
  const tangPager = document.getElementById('tangBookPager');
  const tangCount = document.getElementById('tangBookCount');
  const tangKwInput = document.getElementById('tangBookKw');
  const tangCategorySelect = document.getElementById('tangBookCategory');
  const tangStatusSelect = document.getElementById('tangBookStatus');

  /* ---------------- 分类下拉 ---------------- */

  async function tangLoadCategories() {
    try {
      const tangList = await Tang.api('/admin/categories');
      const tangOptions = (tangList || [])
        .filter((tangItem) => tangItem.type === 'book')
        .map((tangItem) => `<option value="${tangItem.id}">${Tang.escapeHtml(tangItem.name)}</option>`)
        .join('');
      tangCategorySelect.innerHTML = `<option value="">全部分类</option>${tangOptions}`;
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
    }
  }

  /* ---------------- 列表渲染 ---------------- */

  function tangRowHtml(tangItem) {
    const tangTitle = Tang.escapeHtml(tangItem.title);

    return `
      <tr>
        <td>
          <img class="tang-admin-thumb" src="${TangAdmin.imageUrl(tangItem.cover)}" alt="${tangTitle}封面">
        </td>
        <td>
          <span class="tang-admin-cell-title" title="${tangTitle}">${tangTitle}</span>
          <span class="tang-admin-cell-sub">#${tangItem.id} · 录入于 ${Tang.formatDateTime(tangItem.created_at, true) || '—'}</span>
        </td>
        <td class="tang-admin-nowrap">${Tang.escapeHtml(tangItem.author || '—')}</td>
        <td class="tang-admin-nowrap">${Tang.escapeHtml(tangItem.category_name || '未分类')}</td>
        <td>
          <span class="tang-admin-cell-title">${Tang.escapeHtml(tangItem.publisher || '—')}</span>
          <span class="tang-admin-cell-sub">ISBN ${Tang.escapeHtml(tangItem.isbn || '—')}</span>
        </td>
        <td>${Tang.escapeHtml(tangItem.location || '—')}</td>
        <td>${tangItem.available === 1 ? TangAdmin.badge('可借阅', 'pass') : TangAdmin.badge('已借完', 'off')}</td>
        <td>${Number(tangItem.views || 0).toLocaleString('zh-CN')}</td>
        <td>${tangItem.status === 1 ? TangAdmin.badge('已发布', 'publish') : TangAdmin.badge('草稿', 'draft')}</td>
        <td>
          <div class="tang-admin-actions">
            <a class="tang-admin-link-btn" href="book_form.html?id=${tangItem.id}">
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
    return `<tr><td colspan="10"><div class="tang-admin-empty">
      <i class="tang-icon tang-icon-book"></i>${Tang.escapeHtml(tangText)}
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

    tangBody.innerHTML = '<tr><td colspan="10"><div class="tang-admin-loading">数据加载中…</div></td></tr>';

    try {
      const tangData = await Tang.api(`/admin/books?${tangParams.toString()}`);
      console.log('[tang] 馆藏列表：', tangData);
      const tangList = tangData.list || [];
      tangListCount = tangList.length;

      if (tangCount) tangCount.textContent = `共 ${tangData.total || 0} 条`;
      tangBody.innerHTML = tangList.length ? tangList.map(tangRowHtml).join('') : tangEmptyRow('没有符合条件的馆藏，试试调整筛选条件');

      Tang.pagination(tangPager, tangData, (tangPage) => {
        tangState.page = tangPage;
        tangLoadList();
      });
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      console.error('[tang] 馆藏列表加载失败：', tangErr);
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

  document.getElementById('tangBookQuery').addEventListener('click', tangApplyFilter);

  document.getElementById('tangBookReset').addEventListener('click', () => {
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
    const tangOk = await Tang.confirm('删除馆藏', `确定要删除《${tangTitle}》吗？删除后不可恢复。`);
    if (!tangOk) return;

    tangButton.disabled = true;
    try {
      await Tang.api(`/admin/books/${tangId}`, { method: 'DELETE' });
      Tang.toast('馆藏已删除', 'success');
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
