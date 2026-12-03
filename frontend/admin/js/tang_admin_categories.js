/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 分类管理脚本：活动 / 馆藏分组展示，页面内弹窗新增与编辑，删除时提示后端引用信息
 * 接口：GET/POST /api/admin/categories、PUT/DELETE /api/admin/categories/:id
 */
(async function tangCategoriesPageInit() {
  'use strict';

  const tangUser = await TangAdmin.init('categories');
  if (!tangUser) return;

  let tangCategoryList = [];
  let tangEditing = null;

  const tangActivityBody = document.getElementById('tangActivityCategoryBody');
  const tangBookBody = document.getElementById('tangBookCategoryBody');
  const tangMask = document.getElementById('tangCategoryModalMask');
  const tangModalTitle = document.getElementById('tangCategoryModalTitle');
  const tangNameInput = document.getElementById('tangCategoryName');
  const tangTypeSelect = document.getElementById('tangCategoryType');
  const tangSortInput = document.getElementById('tangCategorySort');
  const tangStatusSelect = document.getElementById('tangCategoryStatus');
  const tangSubmitBtn = document.getElementById('tangCategorySubmit');

  /* ---------------- 表格渲染 ---------------- */

  function tangRowHtml(tangItem) {
    const tangName = Tang.escapeHtml(tangItem.name);
    return `
      <tr>
        <td>${Number(tangItem.sort || 0)}</td>
        <td>
          <span class="tang-admin-cell-title" title="${tangName}">${tangName}</span>
          <span class="tang-admin-cell-sub">#${tangItem.id}</span>
        </td>
        <td>${tangItem.status === 1 ? TangAdmin.badge('启用', 'pass') : TangAdmin.badge('停用', 'off')}</td>
        <td class="tang-admin-nowrap">${Tang.formatDateTime(tangItem.created_at, true) || '—'}</td>
        <td>
          <div class="tang-admin-actions">
            <button type="button" class="tang-admin-link-btn" data-action="edit" data-id="${tangItem.id}">
              <i class="tang-icon tang-icon-edit"></i>编辑
            </button>
            <button type="button" class="tang-admin-link-btn is-danger"
              data-action="delete" data-id="${tangItem.id}" data-name="${tangName}">
              <i class="tang-icon tang-icon-trash"></i>删除
            </button>
          </div>
        </td>
      </tr>`;
  }

  function tangEmptyRow(tangText) {
    return `<tr><td colspan="5"><div class="tang-admin-empty">
      <i class="tang-icon tang-icon-filter"></i>${Tang.escapeHtml(tangText)}
    </div></td></tr>`;
  }

  function tangRenderTable(tangBox, tangType) {
    const tangRows = tangCategoryList.filter((tangItem) => tangItem.type === tangType);
    if (!tangRows.length) {
      tangBox.innerHTML = tangEmptyRow('暂无分类，点击右上角新增');
      return;
    }
    tangBox.innerHTML = tangRows.map(tangRowHtml).join('');
  }

  function tangRenderAll() {
    tangRenderTable(tangActivityBody, 'activity');
    tangRenderTable(tangBookBody, 'book');
  }

  /* ---------------- 数据加载 ---------------- */

  async function tangLoadCategories() {
    try {
      const tangList = await Tang.api('/admin/categories');
      console.log('[tang] 分类列表：', tangList);
      tangCategoryList = Array.isArray(tangList) ? tangList : [];
      tangRenderAll();
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      console.error('[tang] 分类列表加载失败：', tangErr);
      tangActivityBody.innerHTML = tangEmptyRow('数据加载失败，请稍后重试');
      tangBookBody.innerHTML = tangEmptyRow('数据加载失败，请稍后重试');
    }
  }

  /* ---------------- 弹窗 ---------------- */

  function tangClearErrors() {
    tangMask.querySelectorAll('.tang-field-error').forEach((tangBox) => {
      tangBox.textContent = '';
    });
    tangMask.querySelectorAll('.is-error').forEach((tangBox) => {
      tangBox.classList.remove('is-error');
    });
  }

  function tangOpenModal(tangType, tangItem) {
    tangEditing = tangItem || null;
    tangClearErrors();
    tangModalTitle.textContent = tangItem ? `编辑分类 #${tangItem.id}` : '新增分类';
    tangSubmitBtn.textContent = tangItem ? '保存修改' : '新增分类';
    tangNameInput.value = tangItem ? tangItem.name : '';
    tangTypeSelect.value = tangItem ? tangItem.type : tangType;
    tangSortInput.value = tangItem ? tangItem.sort : 10;
    tangStatusSelect.value = tangItem ? String(tangItem.status) : '1';
    tangMask.classList.add('is-open');
    setTimeout(() => tangNameInput.focus(), 120);
  }

  function tangCloseModal() {
    tangMask.classList.remove('is-open');
    tangEditing = null;
  }

  function tangValidate() {
    tangClearErrors();
    const tangName = tangNameInput.value.trim();
    if (tangName.length < 2 || tangName.length > 50) {
      const tangField = tangNameInput.closest('.tang-field');
      const tangError = tangField ? tangField.querySelector('.tang-field-error') : null;
      if (tangError) tangError.textContent = '分类名称需为 2~50 个字符';
      tangNameInput.classList.add('is-error');
      tangNameInput.focus();
      return false;
    }
    return true;
  }

  async function tangSaveCategory() {
    if (!tangValidate()) return;

    const tangPayload = {
      name: tangNameInput.value.trim(),
      type: tangTypeSelect.value,
      sort: Number(tangSortInput.value) || 0,
      status: Number(tangStatusSelect.value)
    };

    tangSubmitBtn.disabled = true;
    try {
      console.log('[tang] 提交分类数据：', tangPayload);
      if (tangEditing) {
        await Tang.api(`/admin/categories/${tangEditing.id}`, { method: 'PUT', body: JSON.stringify(tangPayload) });
      } else {
        await Tang.api('/admin/categories', { method: 'POST', body: JSON.stringify(tangPayload) });
      }
      Tang.toast(tangEditing ? '分类已更新' : '分类已创建', 'success');
      tangCloseModal();
      await tangLoadCategories();
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      console.error('[tang] 分类保存失败：', tangErr);
    } finally {
      tangSubmitBtn.disabled = false;
    }
  }

  /* ---------------- 事件 ---------------- */

  document.getElementById('tangAddActivityCategory').addEventListener('click', () => tangOpenModal('activity'));
  document.getElementById('tangAddBookCategory').addEventListener('click', () => tangOpenModal('book'));
  document.getElementById('tangCategoryCancel').addEventListener('click', tangCloseModal);
  tangSubmitBtn.addEventListener('click', tangSaveCategory);

  tangMask.addEventListener('click', (tangEvent) => {
    if (tangEvent.target === tangMask) tangCloseModal();
  });

  tangNameInput.addEventListener('keydown', (tangEvent) => {
    if (tangEvent.key === 'Enter') {
      tangEvent.preventDefault();
      tangSaveCategory();
    }
  });

  async function tangHandleTableClick(tangEvent) {
    const tangButton = tangEvent.target.closest('[data-action]');
    if (!tangButton) return;

    const tangId = parseInt(tangButton.dataset.id, 10);
    const tangItem = tangCategoryList.find((tangRow) => tangRow.id === tangId);
    if (!tangItem) return;

    if (tangButton.dataset.action === 'edit') {
      tangOpenModal(tangItem.type, tangItem);
      return;
    }

    const tangOk = await Tang.confirm('删除分类', `确定要删除分类「${tangItem.name}」吗？`);
    if (!tangOk) return;

    tangButton.disabled = true;
    try {
      await Tang.api(`/admin/categories/${tangId}`, { method: 'DELETE' });
      Tang.toast('分类已删除', 'success');
      await tangLoadCategories();
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      tangButton.disabled = false;
    }
  }

  tangActivityBody.addEventListener('click', tangHandleTableClick);
  tangBookBody.addEventListener('click', tangHandleTableClick);

  await tangLoadCategories();
})();
