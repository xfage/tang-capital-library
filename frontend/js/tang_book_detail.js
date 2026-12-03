/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 馆藏详情脚本：URL 传参取 id → 详情接口渲染、收藏、评论
 */
(function () {
  'use strict';

  Tang.init({ active: 'books' });

  const tangBookId = parseInt(Tang.getQuery('id'), 10);
  const tangPanel = document.getElementById('tangBookPanel');
  const tangInfo = document.getElementById('tangBookInfo');
  const tangRelated = document.getElementById('tangBookRelated');
  const tangCommentList = document.getElementById('tangBookCommentList');
  const tangCommentPager = document.getElementById('tangBookCommentPager');
  const tangCommentForm = document.getElementById('tangBookCommentForm');
  const tangCommentInput = document.getElementById('tangBookCommentInput');
  const tangCommentTip = document.getElementById('tangBookCommentTip');

  let tangCommentPage = 1;

  if (!tangBookId) {
    Tang.toast('缺少馆藏 id，正在返回列表', 'error');
    setTimeout(() => { window.location.href = 'books.html'; }, 800);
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
      const tangData = await Tang.api(`/books/${tangBookId}`);
      const tangBook = tangData.detail;
      document.title = `${tangBook.title} · 首都图书馆`;
      document.getElementById('tangCrumb').textContent = tangBook.title;

      tangPanel.innerHTML = `
        <div style="display:grid;grid-template-columns:300px 1fr;gap:30px;align-items:start">
          <div style="border-radius:12px;overflow:hidden;box-shadow:0 14px 30px rgba(70,35,15,.14)">
            <img src="${Tang.escapeHtml(tangBook.cover || 'images/tang_cover_book1.svg')}" alt="${Tang.escapeHtml(tangBook.title)}" style="width:100%;display:block">
          </div>
          <div>
            <h1 class="tang-detail-title" style="font-size:28px;margin-bottom:10px">${Tang.escapeHtml(tangBook.title)}</h1>
            <div class="tang-detail-meta" style="padding-bottom:14px">
              <span><i class="tang-icon tang-icon-user"></i>${Tang.escapeHtml(tangBook.author)}</span>
              <span><i class="tang-icon tang-icon-book"></i>${Tang.escapeHtml(tangBook.publisher)}</span>
              <span><i class="tang-icon tang-icon-eye"></i>${tangBook.views} 次浏览</span>
              <span class="${tangBook.available ? 'tang-available' : 'tang-unavailable'}">${tangBook.available ? '可借阅' : '已借出'}</span>
            </div>
            <p class="tang-text-muted" style="margin-top:16px;font-size:14px;line-height:1.9">${Tang.escapeHtml(tangBook.summary)}</p>
            <div class="tang-detail-actions" style="margin-top:20px;padding-top:0;border-top:none">
              <button type="button" class="tang-btn tang-btn-ghost" id="tangBookFavoriteBtn">
                <i class="tang-icon tang-icon-heart"></i>${tangData.isFavorite ? '已收藏' : '收藏'}
              </button>
              <a class="tang-btn tang-btn-plain" href="books.html">
                <i class="tang-icon tang-icon-book"></i>返回馆藏
              </a>
            </div>
          </div>
        </div>
        <div style="margin-top:26px;padding-top:22px;border-top:1px dashed #e7ded1">
          <h2 style="font-size:20px;margin-bottom:12px">内容简介</h2>
          <div class="tang-article">${tangParagraphs(tangBook.content)}</div>
        </div>`;

      const tangFavoriteBtn = document.getElementById('tangBookFavoriteBtn');
      if (tangData.isFavorite) {
        tangFavoriteBtn.classList.add('is-favorite');
        Tang.api('/user/favorites?page=1&size=50').then((tangFavorites) => {
          const tangMatched = tangFavorites.list.find(
            (tangItem) => tangItem.target_type === 'book' && tangItem.target_id === tangBookId
          );
          if (tangMatched) tangFavoriteBtn.dataset.favoriteId = tangMatched.id;
        }).catch(() => {});
      }
      tangFavoriteBtn.addEventListener('click', () => Tang.toggleFavorite('book', tangBookId, tangFavoriteBtn));

      tangInfo.innerHTML = `
        <li><span class="tang-info-label">书名</span><span>${Tang.escapeHtml(tangBook.title)}</span></li>
        <li><span class="tang-info-label">作者</span><span>${Tang.escapeHtml(tangBook.author)}</span></li>
        <li><span class="tang-info-label">出版社</span><span>${Tang.escapeHtml(tangBook.publisher)}</span></li>
        <li><span class="tang-info-label">ISBN</span><span>${Tang.escapeHtml(tangBook.isbn || '—')}</span></li>
        <li><span class="tang-info-label">分类</span><span>${Tang.escapeHtml(tangBook.category_name || '—')}</span></li>
        <li><span class="tang-info-label">馆藏位置</span><span>${Tang.escapeHtml(tangBook.location)}</span></li>
        <li><span class="tang-info-label">借阅状态</span><span>${tangBook.available ? '可外借' : '已借出，可预约'}</span></li>`;

      if (tangData.related && tangData.related.length) {
        tangRelated.innerHTML = tangData.related.map((tangItem) => `
          <a class="tang-related-item" href="book_detail.html?id=${tangItem.id}">
            <img src="${Tang.escapeHtml(tangItem.cover || 'images/tang_cover_book1.svg')}" alt="${Tang.escapeHtml(tangItem.title)}">
            <div>
              <h4>${Tang.escapeHtml(tangItem.title)}</h4>
              <span>${Tang.escapeHtml(tangItem.author)} · ${tangItem.available ? '可借' : '已借出'}</span>
            </div>
          </a>`).join('');
      } else {
        tangRelated.innerHTML = '<p class="tang-text-muted" style="font-size:13px">暂无同类馆藏推荐</p>';
      }
    } catch (tangErr) {
      tangPanel.innerHTML = `<div class="tang-empty"><p>${Tang.escapeHtml(tangErr.message)}</p><a class="tang-btn tang-btn-ghost tang-btn-sm" href="books.html" style="margin-top:12px">返回馆藏列表</a></div>`;
      Tang.toast(tangErr.message, 'error');
    }
  }

  async function tangLoadComments() {
    try {
      const tangData = await Tang.api(`/comments?targetType=book&targetId=${tangBookId}&page=${tangCommentPage}&size=5`);
      if (!tangData.list.length) {
        tangCommentList.innerHTML = '<div class="tang-empty" style="padding:30px 0"><p>还没有评论，来写下第一条阅读感受吧</p></div>';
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
        body: JSON.stringify({ targetType: 'book', targetId: tangBookId, content: tangContent })
      });
      tangCommentInput.value = '';
      Tang.toast('评论已提交，审核通过后展示', 'success');
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
    } finally {
      tangSubmit.disabled = false;
    }
  });

  tangLoadDetail();
  tangLoadComments();
})();
