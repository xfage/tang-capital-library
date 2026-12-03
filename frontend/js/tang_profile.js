/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 个人中心脚本：资料展示与修改、收藏列表分页与取消收藏
 * 依赖 js/tang_common.js 暴露的 window.Tang
 */
(function () {
  'use strict';

  const TANG_ROLE_TEXT = { admin: '管理员', editor: '内容编辑', user: '读者' };
  const TANG_FAV_SIZE = 5;
  const TANG_EMAIL_REG = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/;
  const TANG_PHONE_REG = /^1[3-9]\d{9}$/;

  // 无 token 时直接回登录页，并带上回跳地址
  if (!Tang.getToken()) {
    window.location.href = 'login.html?redirect=profile.html';
    return;
  }

  Tang.init({ active: 'profile' });

  const tangPanelInfo = document.getElementById('tangPanelInfo');
  const tangPanelFav = document.getElementById('tangPanelFav');
  const tangNavButtons = document.querySelectorAll('[data-tang-panel]');

  const tangSideName = document.getElementById('tangProfileName');
  const tangSideRole = document.getElementById('tangProfileRole');
  const tangInfoUsername = document.getElementById('tangInfoUsername');
  const tangInfoRole = document.getElementById('tangInfoRole');
  const tangInfoCreated = document.getElementById('tangInfoCreated');

  const tangProfileForm = document.getElementById('tangProfileForm');
  const tangNickname = document.getElementById('tangProfileNickname');
  const tangEmail = document.getElementById('tangProfileEmail');
  const tangPhone = document.getElementById('tangProfilePhone');
  const tangProfileSubmit = document.getElementById('tangProfileSubmit');

  const tangFavList = document.getElementById('tangFavList');
  const tangFavPagination = document.getElementById('tangFavPagination');
  const tangFavTotal = document.getElementById('tangFavTotal');

  let tangFavPage = 1;

  function tangRoleText(tangRole) {
    return TANG_ROLE_TEXT[tangRole] || '读者';
  }

  /* ---------------- 面板切换 ---------------- */

  function tangSwitchPanel(tangKey) {
    tangNavButtons.forEach((tangButton) => {
      tangButton.classList.toggle('is-active', tangButton.dataset.tangPanel === tangKey);
    });
    tangPanelInfo.classList.toggle('tang-hidden', tangKey !== 'info');
    tangPanelFav.classList.toggle('tang-hidden', tangKey !== 'fav');
    if (tangKey === 'fav') tangLoadFavorites(tangFavPage);
  }

  tangNavButtons.forEach((tangButton) => {
    tangButton.addEventListener('click', () => {
      if (tangButton.classList.contains('is-active')) return;
      tangSwitchPanel(tangButton.dataset.tangPanel);
    });
  });

  /* ---------------- 资料设置 ---------------- */

  function tangRenderProfile(tangUser) {
    if (!tangUser) return;
    tangSideName.textContent = tangUser.nickname || tangUser.username || '读者';
    tangSideRole.textContent = tangRoleText(tangUser.role);
    tangInfoUsername.textContent = tangUser.username || '-';
    tangInfoRole.textContent = tangRoleText(tangUser.role);
    tangInfoCreated.textContent = Tang.formatDateTime(tangUser.created_at, true) || '-';
    tangNickname.value = tangUser.nickname || '';
    tangEmail.value = tangUser.email || '';
    tangPhone.value = tangUser.phone || '';
  }

  async function tangLoadProfile() {
    try {
      const tangData = await Tang.api('/user/profile');
      console.log('[tang] GET /api/user/profile 返回：', tangData);
      tangRenderProfile(tangData.user);
      tangFavTotal.textContent = `共 ${tangData.favoriteCount || 0} 条`;
      Tang.setUser(Object.assign({}, Tang.getUser() || {}, tangData.user));
    } catch (tangErr) {
      console.error('[tang] GET /api/user/profile 失败：', tangErr);
      if (tangErr.code !== 401) Tang.toast(tangErr.message, 'error');
    }
  }

  /** 写入 / 清除单个字段的错误提示，返回是否通过 */
  function tangShowFieldError(tangInput, tangMessage) {
    tangInput.classList.toggle('is-error', Boolean(tangMessage));
    const tangErrorNode = document.getElementById(`${tangInput.id}Error`);
    if (tangErrorNode) tangErrorNode.textContent = tangMessage || '';
    return !tangMessage;
  }

  function tangNicknameMessage() {
    const tangValue = tangNickname.value.trim();
    if (!tangValue) return '请输入昵称';
    return tangValue.length >= 2 && tangValue.length <= 20 ? '' : '昵称长度需为 2~20 个字符';
  }

  function tangEmailMessage() {
    const tangValue = tangEmail.value.trim();
    if (!tangValue) return '';
    return TANG_EMAIL_REG.test(tangValue) ? '' : '邮箱格式不正确';
  }

  function tangPhoneMessage() {
    const tangValue = tangPhone.value.trim();
    if (!tangValue) return '';
    return TANG_PHONE_REG.test(tangValue) ? '' : '手机号格式不正确';
  }

  const tangProfileFields = [
    { input: tangNickname, message: tangNicknameMessage },
    { input: tangEmail, message: tangEmailMessage },
    { input: tangPhone, message: tangPhoneMessage }
  ];

  tangProfileFields.forEach((tangField) => {
    tangField.input.addEventListener('blur', () => {
      tangShowFieldError(tangField.input, tangField.message());
    });
    tangField.input.addEventListener('input', () => {
      if (tangField.input.classList.contains('is-error')) {
        tangShowFieldError(tangField.input, tangField.message());
      }
    });
  });

  tangProfileForm.addEventListener('submit', async (tangEvent) => {
    tangEvent.preventDefault();

    let tangFirstInvalid = null;
    tangProfileFields.forEach((tangField) => {
      const tangOk = tangShowFieldError(tangField.input, tangField.message());
      if (!tangOk && !tangFirstInvalid) tangFirstInvalid = tangField.input;
    });
    if (tangFirstInvalid) {
      tangFirstInvalid.focus();
      return;
    }

    const tangIdleText = tangProfileSubmit.textContent;
    tangProfileSubmit.disabled = true;
    tangProfileSubmit.textContent = '保存中…';
    try {
      const tangUser = await Tang.api('/user/profile', {
        method: 'PUT',
        body: JSON.stringify({
          nickname: tangNickname.value.trim(),
          email: tangEmail.value.trim(),
          phone: tangPhone.value.trim()
        })
      });
      console.log('[tang] PUT /api/user/profile 返回：', tangUser);
      Tang.setUser(Object.assign({}, Tang.getUser() || {}, tangUser));
      tangRenderProfile(tangUser);
      Tang.toast('资料已更新', 'success');
    } catch (tangErr) {
      console.error('[tang] PUT /api/user/profile 失败：', tangErr);
      Tang.toast(tangErr.message, 'error');
    } finally {
      tangProfileSubmit.textContent = tangIdleText;
      tangProfileSubmit.disabled = false;
    }
  });

  /* ---------------- 我的收藏 ---------------- */

  function tangFavoriteItemHtml(tangItem) {
    const tangIsActivity = tangItem.target_type === 'activity';
    const tangDetailUrl = tangIsActivity
      ? `activity_detail.html?id=${tangItem.target_id}`
      : `book_detail.html?id=${tangItem.target_id}`;
    const tangCover = tangItem.target_cover
      || (tangIsActivity ? 'images/tang_cover_reading.svg' : 'images/tang_cover_book1.svg');
    const tangTitle = tangItem.target_title || (tangIsActivity ? '已下架的活动' : '已下架的馆藏');
    const tangDesc = tangIsActivity
      ? `${Tang.formatDateTime(tangItem.target_start_time) || '时间待定'} · ${tangItem.target_summary || '暂无简介'}`
      : `作者：${tangItem.target_author || '佚名'}${tangItem.target_summary ? ` · ${tangItem.target_summary}` : ''}`;

    return `
      <div class="tang-fav-item">
        <img src="${Tang.escapeHtml(tangCover)}" alt="${Tang.escapeHtml(tangTitle)}">
        <div class="tang-fav-item-body">
          <h3><a href="${tangDetailUrl}">${Tang.escapeHtml(tangTitle)}</a></h3>
          <p>${Tang.escapeHtml(tangDesc)}</p>
          <div class="tang-card-meta tang-fav-meta">
            <span><i class="tang-icon ${tangIsActivity ? 'tang-icon-calendar' : 'tang-icon-book'}"></i>${tangIsActivity ? '活动' : '馆藏'}</span>
            <span><i class="tang-icon tang-icon-clock"></i>收藏于 ${Tang.escapeHtml(Tang.formatDateTime(tangItem.created_at, true))}</span>
          </div>
        </div>
        <button type="button" class="tang-btn tang-btn-plain tang-btn-sm" data-favorite-id="${tangItem.id}">取消收藏</button>
      </div>`;
  }

  function tangRenderFavorites(tangList) {
    if (!tangList.length) {
      tangFavList.innerHTML = `
        <div class="tang-empty">
          <i class="tang-icon tang-icon-star"></i>
          <p>还没有收藏任何内容</p>
          <p class="tang-text-muted">去<a href="activities.html">活动讲座</a>或<a href="books.html">馆藏推荐</a>看看，点击「收藏」即可加入这里</p>
        </div>`;
      return;
    }
    tangFavList.innerHTML = tangList.map(tangFavoriteItemHtml).join('');
  }

  async function tangLoadFavorites(tangPage) {
    tangFavList.innerHTML = '<div class="tang-empty"><p>正在加载收藏…</p></div>';
    tangFavPagination.innerHTML = '';
    try {
      const tangData = await Tang.api(`/user/favorites?page=${tangPage}&size=${TANG_FAV_SIZE}`);
      console.log('[tang] GET /api/user/favorites 返回：', tangData);
      tangFavPage = tangData.page || 1;
      tangFavTotal.textContent = `共 ${tangData.total || 0} 条`;
      tangRenderFavorites(tangData.list || []);
      Tang.pagination(tangFavPagination, tangData, (tangTargetPage) => tangLoadFavorites(tangTargetPage));
    } catch (tangErr) {
      console.error('[tang] GET /api/user/favorites 失败：', tangErr);
      tangFavList.innerHTML = `<div class="tang-empty"><p>${Tang.escapeHtml(tangErr.message)}</p></div>`;
      if (tangErr.code !== 401) Tang.toast(tangErr.message, 'error');
    }
  }

  tangFavList.addEventListener('click', async (tangEvent) => {
    const tangButton = tangEvent.target.closest('[data-favorite-id]');
    if (!tangButton) return;

    const tangFavoriteId = tangButton.dataset.favoriteId;
    const tangConfirmed = await Tang.confirm('取消收藏', '确定要取消这条收藏吗？');
    if (!tangConfirmed) return;

    tangButton.disabled = true;
    tangButton.textContent = '处理中…';
    try {
      await Tang.api(`/user/favorites/${tangFavoriteId}`, { method: 'DELETE' });
      console.log(`[tang] DELETE /api/user/favorites/${tangFavoriteId} 成功`);
      Tang.toast('已取消收藏', 'info');
      // 当前页只剩一条时退回上一页，避免出现空页
      if (tangFavList.querySelectorAll('.tang-fav-item').length <= 1 && tangFavPage > 1) {
        tangFavPage -= 1;
      }
      tangLoadFavorites(tangFavPage);
    } catch (tangErr) {
      console.error('[tang] DELETE /api/user/favorites 失败：', tangErr);
      Tang.toast(tangErr.message, 'error');
      tangButton.disabled = false;
      tangButton.textContent = '取消收藏';
    }
  });

  /* ---------------- 初始化 ---------------- */

  tangLoadProfile();
})();
