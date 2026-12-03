/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 活动详情脚本：URL 传参取 id → 调用详情接口渲染、收藏、评论、Canvas 海报
 */
(function () {
  'use strict';

  Tang.init({ active: 'activities' });

  const tangActivityId = parseInt(Tang.getQuery('id'), 10);
  const tangPanel = document.getElementById('tangDetailPanel');
  const tangInfo = document.getElementById('tangDetailInfo');
  const tangRelated = document.getElementById('tangRelatedList');
  const tangCommentList = document.getElementById('tangCommentList');
  const tangCommentPager = document.getElementById('tangCommentPager');
  const tangCommentForm = document.getElementById('tangCommentForm');
  const tangCommentTip = document.getElementById('tangCommentTip');
  const tangCommentInput = document.getElementById('tangCommentInput');

  let tangDetail = null;
  let tangPosterCanvas = null;
  let tangCommentPage = 1;

  if (!tangActivityId) {
    Tang.toast('缺少活动 id，正在返回列表', 'error');
    setTimeout(() => { window.location.href = 'activities.html'; }, 800);
    return;
  }

  function tangParagraphs(tangText) {
    return String(tangText || '')
      .split(/\n+/)
      .filter((tangLine) => tangLine.trim())
      .map((tangLine) => `<p>${Tang.escapeHtml(tangLine.trim())}</p>`)
      .join('');
  }

  async function tangLoadDetail() {
    try {
      const tangData = await Tang.api(`/activities/${tangActivityId}`);
      tangDetail = tangData.detail;
      document.title = `${tangDetail.title} · 首都图书馆`;
      document.getElementById('tangCrumb').textContent = tangDetail.title;

      tangPanel.innerHTML = `
        <h1 class="tang-detail-title">${Tang.escapeHtml(tangDetail.title)}</h1>
        <div class="tang-detail-meta">
          <span><i class="tang-icon tang-icon-calendar"></i>${Tang.formatDateTime(tangDetail.start_time, true)}</span>
          <span><i class="tang-icon tang-icon-location"></i>${Tang.escapeHtml(tangDetail.location)}</span>
          <span><i class="tang-icon tang-icon-eye"></i>${tangDetail.views} 次浏览</span>
          <span><i class="tang-icon tang-icon-filter"></i>${Tang.escapeHtml(tangDetail.category_name || '活动')}</span>
        </div>
        <div class="tang-detail-cover">
          <img src="${Tang.escapeHtml(tangDetail.cover || 'images/tang_cover_reading.svg')}" alt="${Tang.escapeHtml(tangDetail.title)}">
        </div>
        <div class="tang-article">${tangParagraphs(tangDetail.content)}</div>
        <div class="tang-detail-actions">
          <button type="button" class="tang-btn tang-btn-ghost" id="tangFavoriteBtn">
            <i class="tang-icon tang-icon-heart"></i>${tangData.isFavorite ? '已收藏' : '收藏'}
          </button>
          <button type="button" class="tang-btn tang-btn-primary" id="tangPosterBtn">
            <i class="tang-icon tang-icon-image"></i>生成分享海报
          </button>
          <button type="button" class="tang-btn tang-btn-plain" id="tangPrintBtn">
            <i class="tang-icon tang-icon-download"></i>打印本页
          </button>
        </div>`;

      const tangFavoriteBtn = document.getElementById('tangFavoriteBtn');
      if (tangData.isFavorite) {
        tangFavoriteBtn.classList.add('is-favorite');
        Tang.api('/user/favorites?page=1&size=50').then((tangFavorites) => {
          const tangMatched = tangFavorites.list.find(
            (tangItem) => tangItem.target_type === 'activity' && tangItem.target_id === tangActivityId
          );
          if (tangMatched) tangFavoriteBtn.dataset.favoriteId = tangMatched.id;
        }).catch(() => {});
      }
      tangFavoriteBtn.addEventListener('click', () => Tang.toggleFavorite('activity', tangActivityId, tangFavoriteBtn));

      document.getElementById('tangPosterBtn').addEventListener('click', () => {
        tangPosterCanvas = TangPoster.open({
          id: tangDetail.id,
          title: tangDetail.title,
          category: tangDetail.category_name,
          time: Tang.formatDateTime(tangDetail.start_time, true),
          location: tangDetail.location,
          summary: tangDetail.summary,
          views: tangDetail.views
        });
      });
      document.getElementById('tangPrintBtn').addEventListener('click', () => window.print());

      tangInfo.innerHTML = `
        <li><span class="tang-info-label">活动分类</span><span>${Tang.escapeHtml(tangDetail.category_name || '—')}</span></li>
        <li><span class="tang-info-label">开始时间</span><span>${Tang.formatDateTime(tangDetail.start_time, true)}</span></li>
        <li><span class="tang-info-label">结束时间</span><span>${tangDetail.end_time ? Tang.formatDateTime(tangDetail.end_time, true) : '以现场安排为准'}</span></li>
        <li><span class="tang-info-label">活动地点</span><span>${Tang.escapeHtml(tangDetail.location)}</span></li>
        <li><span class="tang-info-label">参与方式</span><span>凭读者卡免费参与</span></li>`;

      if (tangData.related && tangData.related.length) {
        tangRelated.innerHTML = tangData.related.map((tangItem) => `
          <a class="tang-related-item" href="activity_detail.html?id=${tangItem.id}">
            <img src="${Tang.escapeHtml(tangItem.cover || 'images/tang_cover_reading.svg')}" alt="${Tang.escapeHtml(tangItem.title)}">
            <div>
              <h4>${Tang.escapeHtml(tangItem.title)}</h4>
              <span>${Tang.formatDateTime(tangItem.start_time)}</span>
            </div>
          </a>`).join('');
      } else {
        tangRelated.innerHTML = '<p class="tang-text-muted" style="font-size:13px">暂无同类活动推荐</p>';
      }
    } catch (tangErr) {
      tangPanel.innerHTML = `<div class="tang-empty"><p>${Tang.escapeHtml(tangErr.message)}</p><a class="tang-btn tang-btn-ghost tang-btn-sm" href="activities.html" style="margin-top:12px">返回活动列表</a></div>`;
      Tang.toast(tangErr.message, 'error');
    }
  }

  async function tangLoadComments() {
    try {
      const tangData = await Tang.api(`/comments?targetType=activity&targetId=${tangActivityId}&page=${tangCommentPage}&size=5`);
      if (!tangData.list.length) {
        tangCommentList.innerHTML = '<div class="tang-empty" style="padding:30px 0"><p>还没有评论，来写下第一条吧</p></div>';
        tangCommentPager.innerHTML = '';
        return;
      }
      tangCommentList.innerHTML = tangData.list.map((tangItem) => `
        <div class="tang-comment-item">
          <div class="tang-comment-avatar">${Tang.escapeHtml((tangItem.nickname || tangItem.username || '读').slice(0, 1))}</div>
          <div>
            <div class="tang-comment-head">
              <strong>${Tang.escapeHtml(tangItem.nickname || tangItem.username)}</strong>
              <span class="tang-comment-time">${Tang.formatDateTime(tangItem.created_at, true)}</span>
            </div>
            <div class="tang-comment-text">${Tang.escapeHtml(tangItem.content)}</div>
          </div>
        </div>`).join('');

      Tang.pagination(tangCommentPager, tangData, (tangPage) => {
        tangCommentPage = tangPage;
        tangLoadComments();
      });
    } catch (tangErr) {
      tangCommentList.innerHTML = '<p class="tang-text-muted">评论加载失败，请稍后再试</p>';
    }
  }

  if (tangCommentForm) {
    if (!Tang.getToken()) {
      tangCommentTip.textContent = '登录后即可发表评论';
    }
    tangCommentForm.addEventListener('submit', async (tangEvent) => {
      tangEvent.preventDefault();
      if (!Tang.getToken()) {
        Tang.toast('请先登录后再发表评论', 'error');
        setTimeout(Tang.toLogin, 700);
        return;
      }
      const tangContent = tangCommentInput.value.trim();
      if (tangContent.length < 2) {
        Tang.toast('评论至少 2 个字', 'error');
        return;
      }
      const tangSubmit = tangCommentForm.querySelector('button[type="submit"]');
      tangSubmit.disabled = true;
      try {
        await Tang.api('/comments', {
          method: 'POST',
          body: JSON.stringify({ targetType: 'activity', targetId: tangActivityId, content: tangContent })
        });
        tangCommentInput.value = '';
        Tang.toast('评论已提交，审核通过后展示', 'success');
      } catch (tangErr) {
        Tang.toast(tangErr.message, 'error');
      } finally {
        tangSubmit.disabled = false;
      }
    });
  }

  const tangPosterModal = document.getElementById('tangPosterModal');
  if (tangPosterModal) {
    document.getElementById('tangPosterClose').addEventListener('click', () => {
      TangPoster.close();
      tangPosterCanvas = null;
    });
    tangPosterModal.addEventListener('click', (tangEvent) => {
      if (tangEvent.target === tangPosterModal) {
        TangPoster.close();
        tangPosterCanvas = null;
      }
    });
    document.getElementById('tangPosterDownload').addEventListener('click', () => {
      if (!tangPosterCanvas) {
        Tang.toast('海报还未生成', 'error');
        return;
      }
      const tangLink = document.createElement('a');
      tangLink.download = `tang_activity_${tangActivityId}_poster.png`;
      tangLink.href = tangPosterCanvas.toDataURL('image/png');
      tangLink.click();
      Tang.toast('海报已开始下载', 'success');
    });
  }

  tangLoadDetail();
  tangLoadComments();
})();
