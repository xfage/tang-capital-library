/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 后台公共脚本：登录态校验、侧边栏与顶栏渲染、菜单权限（RBAC）、通用小组件
 * 页面只放 <aside id="tangAdminSide"></aside> 与 <div id="tangAdminTop"></div>，
 * 由 TangAdmin.init(activeKey) 负责填充内容，不再调用前台 Tang.init
 */
(function () {
  'use strict';

  const TANG_ADMIN_MENUS = [
    { key: 'dashboard', text: '仪表盘', href: 'index.html', icon: 'tang-icon-dashboard', group: '内容运营' },
    { key: 'activities', text: '活动管理', href: 'activities.html', icon: 'tang-icon-calendar', group: '内容运营' },
    { key: 'books', text: '馆藏管理', href: 'books.html', icon: 'tang-icon-book', group: '内容运营' },
    { key: 'categories', text: '分类管理', href: 'categories.html', icon: 'tang-icon-filter', group: '内容运营' },
    { key: 'comments', text: '评论审核', href: 'comments.html', icon: 'tang-icon-chat', group: '内容运营' },
    { key: 'users', text: '用户管理', href: 'users.html', icon: 'tang-icon-user', group: '系统管理', tangAdminOnly: true },
    { key: 'logs', text: '操作日志', href: 'logs.html', icon: 'tang-icon-clock', group: '系统管理', tangAdminOnly: true }
  ];

  const TANG_ADMIN_ROLE_TEXT = { admin: '系统管理员', editor: '内容编辑', user: '普通读者' };

  let tangAdminProfile = null;

  /* ---------------- 基础工具 ---------------- */

  function tangAdminRoleName(tangRole) {
    return TANG_ADMIN_ROLE_TEXT[tangRole] || '未知角色';
  }

  function tangAdminBadge(tangText, tangType) {
    return `<span class="tang-admin-badge is-${tangType || 'plain'}">${Tang.escapeHtml(tangText)}</span>`;
  }

  /** 把接口里的 images/xxx.svg 转成后台页面可用的相对路径 */
  function tangAdminImageUrl(tangPath, tangFallback) {
    const tangValue = String(tangPath || '').trim() || tangFallback || 'images/tang_cover_lecture.svg';
    if (/^(https?:)?\/\//i.test(tangValue) || tangValue.charAt(0) === '/') return tangValue;
    return `../${tangValue.replace(/^\.\//, '')}`;
  }

  /** 登录页地址：携带当前后台页面作为回跳地址 */
  function tangAdminLoginUrl() {
    const tangPath = window.location.pathname.indexOf('/admin/') === 0
      ? window.location.pathname
      : '/admin/index.html';
    return `/login.html?redirect=${encodeURIComponent(tangPath)}`;
  }

  /* ---------------- 侧边栏 ---------------- */

  function tangAdminBuildSide(tangActiveKey, tangUser) {
    const tangIsAdmin = tangUser.role === 'admin';
    const tangMenus = TANG_ADMIN_MENUS.filter((tangItem) => !tangItem.tangAdminOnly || tangIsAdmin);

    let tangLastGroup = '';
    const tangMenuHtml = tangMenus.map((tangItem) => {
      const tangGroupHtml = tangItem.group !== tangLastGroup
        ? `<span class="tang-admin-menu-group">${tangItem.group}</span>`
        : '';
      tangLastGroup = tangItem.group;
      const tangActiveClass = tangItem.key === tangActiveKey ? ' is-active' : '';
      return `${tangGroupHtml}
        <a class="tang-admin-menu-link${tangActiveClass}" href="${tangItem.href}">
          <i class="tang-icon ${tangItem.icon}"></i><span>${tangItem.text}</span>
        </a>`;
    }).join('');

    return `
      <div class="tang-admin-brand">
        <img src="../images/tang_logo.svg" alt="首都图书馆标识">
        <span class="tang-admin-brand-text">
          <span class="tang-admin-brand-title">首都图书馆</span>
          <span class="tang-admin-brand-sub">MANAGEMENT · 管理后台</span>
        </span>
      </div>
      <nav class="tang-admin-menu" aria-label="后台管理菜单">${tangMenuHtml}</nav>
      <div class="tang-admin-side-foot">
        <span class="tang-admin-side-name">唐翊斌 24001010303</span>
        <span>高级网页设计 I · 三级项目</span>
        <span>当前角色：${tangAdminRoleName(tangUser.role)}</span>
      </div>`;
  }

  /* ---------------- 顶栏 ---------------- */

  function tangAdminBuildTop(tangActiveKey, tangUser) {
    const tangMenu = TANG_ADMIN_MENUS.find((tangItem) => tangItem.key === tangActiveKey);
    const tangPageTitle = tangMenu ? tangMenu.text : '管理后台';
    const tangNickname = tangUser.nickname || tangUser.username || '管理员';

    return `
      <div class="tang-admin-top-left">
        <strong>首都图书馆 · 管理后台</strong>
        <span class="tang-admin-top-sep">/</span>
        <span>${Tang.escapeHtml(tangPageTitle)}</span>
      </div>
      <div class="tang-admin-top-right">
        <span class="tang-admin-user">
          <span class="tang-admin-user-avatar">${Tang.escapeHtml(tangNickname.slice(0, 1))}</span>
          <span>${Tang.escapeHtml(tangNickname)}</span>
          <span class="tang-admin-user-role">@${Tang.escapeHtml(tangUser.username || '')}</span>
        </span>
        <a class="tang-admin-top-link" href="../index.html"><i class="tang-icon tang-icon-arrow"></i>返回前台</a>
        <button type="button" class="tang-admin-top-link" id="tangAdminLogout">
          <i class="tang-icon tang-icon-logout"></i>退出登录
        </button>
      </div>`;
  }

  function tangAdminBindTop() {
    const tangLogout = document.getElementById('tangAdminLogout');
    if (!tangLogout) return;
    tangLogout.addEventListener('click', async () => {
      const tangOk = await Tang.confirm('退出登录', '确定要退出当前管理后台账号吗？');
      if (!tangOk) return;
      Tang.clearAuth();
      Tang.toast('已退出登录', 'success');
      setTimeout(() => {
        window.location.href = '../index.html';
      }, 400);
    });
  }

  /* ---------------- 初始化 ---------------- */

  /**
   * 校验登录态并渲染后台框架
   * @param {string} tangActiveKey 当前菜单标识：dashboard / activities / books / categories / comments / users / logs
   * @returns {Promise<object|null>} 校验通过时返回当前管理员信息，失败时返回 null
   */
  async function tangAdminInit(tangActiveKey) {
    const tangSide = document.getElementById('tangAdminSide');
    const tangTop = document.getElementById('tangAdminTop');

    if (!Tang.getToken()) {
      window.location.replace(tangAdminLoginUrl());
      return null;
    }

    let tangProfile;
    try {
      tangProfile = await Tang.api('/user/profile', { silent: true });
    } catch (tangErr) {
      Tang.clearAuth();
      Tang.toast(tangErr.message || '登录已失效，请重新登录', 'error');
      setTimeout(() => {
        window.location.replace(tangAdminLoginUrl());
      }, 600);
      return null;
    }

    const tangUser = (tangProfile && tangProfile.user) || null;
    if (!tangUser) {
      Tang.clearAuth();
      window.location.replace(tangAdminLoginUrl());
      return null;
    }

    if (tangUser.role !== 'admin' && tangUser.role !== 'editor') {
      Tang.toast('当前账号没有后台访问权限', 'error');
      setTimeout(() => {
        window.location.href = '../index.html';
      }, 900);
      return null;
    }

    tangAdminProfile = tangUser;
    Tang.setUser(tangUser);

    if (tangSide) {
      tangSide.classList.add('tang-admin-side');
      tangSide.innerHTML = tangAdminBuildSide(tangActiveKey, tangUser);
    }

    if (tangTop) {
      tangTop.classList.add('tang-admin-top');
      tangTop.innerHTML = tangAdminBuildTop(tangActiveKey, tangUser);
      tangAdminBindTop();
    }

    return tangUser;
  }

  window.TangAdmin = {
    init: tangAdminInit,
    getUser: () => tangAdminProfile,
    badge: tangAdminBadge,
    imageUrl: tangAdminImageUrl,
    roleName: tangAdminRoleName
  };
})();
