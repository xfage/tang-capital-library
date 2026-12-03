/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 活动新增 / 编辑脚本：?id= 判断模式、编辑回填、字段校验、AI 摘要生成
 * 接口：GET /api/admin/activities/:id、POST /api/admin/activities、PUT /api/admin/activities/:id
 */
(async function tangActivityFormPageInit() {
  'use strict';

  const tangUser = await TangAdmin.init('activities');
  if (!tangUser) return;

  const tangId = parseInt(Tang.getQuery('id'), 10) || 0;
  const tangIsEdit = tangId > 0;
  let tangSubmitting = false;

  const tangForm = document.getElementById('tangActivityForm');
  const tangTitleInput = document.getElementById('tangFormTitleInput');
  const tangCategorySelect = document.getElementById('tangFormCategory');
  const tangStartInput = document.getElementById('tangFormStart');
  const tangEndInput = document.getElementById('tangFormEnd');
  const tangLocationInput = document.getElementById('tangFormLocation');
  const tangStatusSelect = document.getElementById('tangFormStatus');
  const tangCoverInput = document.getElementById('tangFormCover');
  const tangCoverPreview = document.getElementById('tangFormCoverPreview');
  const tangSummaryInput = document.getElementById('tangFormSummary');
  const tangSummaryCount = document.getElementById('tangFormSummaryCount');
  const tangContentInput = document.getElementById('tangFormContent');
  const tangContentCount = document.getElementById('tangFormContentCount');
  const tangTagsBox = document.getElementById('tangFormTags');
  const tangAiBtn = document.getElementById('tangFormAiBtn');
  const tangSubmitBtn = document.getElementById('tangFormSubmit');

  /* ---------------- 通用工具 ---------------- */

  /** 后端时间（2026-12-20 14:00:00）转 datetime-local 可用值（2026-12-20T14:00） */
  function tangToInputValue(tangValue) {
    if (!tangValue) return '';
    const tangText = String(tangValue).replace('T', ' ').slice(0, 16);
    return tangText.replace(' ', 'T');
  }

  function tangClearErrors() {
    tangForm.querySelectorAll('.tang-field-error').forEach((tangBox) => {
      tangBox.textContent = '';
    });
    tangForm.querySelectorAll('.is-error').forEach((tangBox) => {
      tangBox.classList.remove('is-error');
    });
  }

  function tangShowError(tangInput, tangMessage) {
    const tangField = tangInput.closest('.tang-field');
    if (!tangField) return;
    const tangError = tangField.querySelector('.tang-field-error');
    if (tangError) tangError.textContent = tangMessage;
    tangInput.classList.add('is-error');
  }

  function tangUpdateCoverPreview() {
    tangCoverPreview.src = TangAdmin.imageUrl(tangCoverInput.value.trim());
  }

  function tangUpdateCounters() {
    tangSummaryCount.textContent = tangSummaryInput.value.length;
    tangContentCount.textContent = tangContentInput.value.trim().length;
  }

  function tangRenderTags(tangTags) {
    if (!tangTags || !tangTags.length) {
      tangTagsBox.innerHTML = '';
      return;
    }
    tangTagsBox.innerHTML = tangTags
      .map((tangTag) => `<span class="tang-admin-tag">#${Tang.escapeHtml(tangTag)}</span>`)
      .join('');
  }

  /* ---------------- 分类下拉 ---------------- */

  async function tangLoadCategories() {
    const tangList = await Tang.api('/admin/categories');
    const tangOptions = (tangList || [])
      .filter((tangItem) => tangItem.type === 'activity')
      .map((tangItem) => `<option value="${tangItem.id}">${Tang.escapeHtml(tangItem.name)}</option>`)
      .join('');
    tangCategorySelect.innerHTML = `<option value="">请选择活动分类</option>${tangOptions}`;
  }

  /* ---------------- 编辑回填 ---------------- */

  async function tangLoadDetail() {
    const tangData = await Tang.api(`/admin/activities/${tangId}`);
    console.log('[tang] 活动详情：', tangData);

    tangTitleInput.value = tangData.title || '';
    tangCategorySelect.value = String(tangData.category_id || '');
    tangStartInput.value = tangToInputValue(tangData.start_time);
    tangEndInput.value = tangToInputValue(tangData.end_time);
    tangLocationInput.value = tangData.location || '';
    tangStatusSelect.value = String(tangData.status === 0 ? 0 : 1);
    tangCoverInput.value = tangData.cover || '';
    tangSummaryInput.value = tangData.summary || '';
    tangContentInput.value = tangData.content || '';

    tangUpdateCoverPreview();
    tangUpdateCounters();
  }

  /* ---------------- 校验与保存 ---------------- */

  function tangValidate() {
    tangClearErrors();
    let tangFirstInvalid = null;

    const tangCollect = (tangInput, tangMessage) => {
      tangShowError(tangInput, tangMessage);
      if (!tangFirstInvalid) tangFirstInvalid = tangInput;
    };

    const tangTitle = tangTitleInput.value.trim();
    if (tangTitle.length < 2 || tangTitle.length > 120) {
      tangCollect(tangTitleInput, '活动标题需为 2~120 个字符');
    }

    if (!tangCategorySelect.value) {
      tangCollect(tangCategorySelect, '请选择活动分类');
    }

    const tangStart = tangStartInput.value;
    if (!tangStart) {
      tangCollect(tangStartInput, '请选择开始时间');
    }

    if (tangStart && tangEndInput.value && tangEndInput.value < tangStart) {
      tangCollect(tangEndInput, '结束时间不能早于开始时间');
    }

    if (!tangLocationInput.value.trim()) {
      tangCollect(tangLocationInput, '请填写活动地点');
    }

    if (tangSummaryInput.value.trim().length > 300) {
      tangCollect(tangSummaryInput, '活动摘要不能超过 300 个字符');
    }

    if (tangContentInput.value.trim().length < 10) {
      tangCollect(tangContentInput, '活动详情正文至少 10 个字符');
    }

    if (tangFirstInvalid) {
      tangFirstInvalid.focus();
      return false;
    }
    return true;
  }

  function tangCollectPayload() {
    return {
      categoryId: Number(tangCategorySelect.value),
      title: tangTitleInput.value.trim(),
      cover: tangCoverInput.value.trim(),
      summary: tangSummaryInput.value.trim(),
      content: tangContentInput.value.trim(),
      startTime: tangStartInput.value,
      endTime: tangEndInput.value,
      location: tangLocationInput.value.trim(),
      status: Number(tangStatusSelect.value)
    };
  }

  async function tangSave() {
    if (tangSubmitting) return;
    if (!tangValidate()) {
      Tang.toast('请检查表单中标红的字段', 'error');
      return;
    }

    tangSubmitting = true;
    tangSubmitBtn.disabled = true;
    const tangOriginalText = tangSubmitBtn.textContent;
    tangSubmitBtn.textContent = '保存中…';

    try {
      const tangPayload = tangCollectPayload();
      console.log('[tang] 提交活动数据：', tangPayload);
      if (tangIsEdit) {
        await Tang.api(`/admin/activities/${tangId}`, { method: 'PUT', body: JSON.stringify(tangPayload) });
      } else {
        await Tang.api('/admin/activities', { method: 'POST', body: JSON.stringify(tangPayload) });
      }
      Tang.toast(tangIsEdit ? '活动已更新' : '活动已创建', 'success');
      setTimeout(() => {
        window.location.href = 'activities.html';
      }, 600);
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      console.error('[tang] 活动保存失败：', tangErr);
      tangSubmitting = false;
      tangSubmitBtn.disabled = false;
      tangSubmitBtn.textContent = tangOriginalText;
    }
  }

  /* ---------------- AI 摘要 ---------------- */

  async function tangGenerateSummary() {
    const tangTitle = tangTitleInput.value.trim();
    const tangContent = tangContentInput.value.trim();
    if (!tangTitle || tangContent.length < 10) {
      Tang.toast('请先填写活动标题与至少 10 个字符的正文', 'error');
      return;
    }

    const tangOriginalHtml = tangAiBtn.innerHTML;
    tangAiBtn.disabled = true;
    tangAiBtn.textContent = 'AI 生成中…';

    try {
      const tangData = await Tang.api('/admin/ai/summary', {
        method: 'POST',
        body: JSON.stringify({ title: tangTitle, content: tangContent })
      });
      if (tangData.summary) {
        tangSummaryInput.value = String(tangData.summary).slice(0, 300);
        tangUpdateCounters();
      }
      tangRenderTags(tangData.tags);
      Tang.toast('摘要与标签已生成，可继续修改后保存', 'success');
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      console.error('[tang] AI 摘要生成失败：', tangErr);
    } finally {
      tangAiBtn.innerHTML = tangOriginalHtml;
      tangAiBtn.disabled = false;
    }
  }

  /* ---------------- 事件绑定 ---------------- */

  tangForm.addEventListener('submit', (tangEvent) => {
    tangEvent.preventDefault();
    tangSave();
  });

  document.getElementById('tangFormCancel').addEventListener('click', () => {
    window.location.href = 'activities.html';
  });

  tangCoverInput.addEventListener('input', tangUpdateCoverPreview);
  tangCoverPreview.addEventListener('error', () => {
    tangCoverPreview.src = '../images/tang_cover_lecture.svg';
  });

  tangSummaryInput.addEventListener('input', tangUpdateCounters);
  tangContentInput.addEventListener('input', tangUpdateCounters);
  tangAiBtn.addEventListener('click', tangGenerateSummary);

  /* ---------------- 初始化 ---------------- */

  if (tangIsEdit) {
    document.getElementById('tangFormTitle').textContent = `编辑活动 #${tangId}`;
    document.getElementById('tangFormSub').textContent = '修改后保存将覆盖原有内容，并写入后台操作日志';
    tangSubmitBtn.textContent = '保存修改';
  } else {
    tangCoverInput.value = 'images/tang_cover_lecture.svg';
  }
  tangUpdateCoverPreview();

  try {
    await tangLoadCategories();
    if (tangIsEdit) {
      await tangLoadDetail();
    }
  } catch (tangErr) {
    Tang.toast(tangErr.message, 'error');
    console.error('[tang] 活动表单初始化失败：', tangErr);
  }
})();
