/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 馆藏列表脚本：分类 tab、关键词搜索、分页
 */
(function () {
  'use strict';

  Tang.init({ active: 'books' });

  const TANG_PAGE_SIZE = 8;
  const tangState = {
    page: Math.max(parseInt(Tang.getQuery('page'), 10) || 1, 1),
    categoryId: parseInt(Tang.getQuery('categoryId'), 10) || 0,
    kw: Tang.getQuery('kw')
  };

  const tangTabs = document.getElementById('tangBookTabs');
  const tangList = document.getElementById('tangBookList');
  const tangPager = document.getElementById('tangBookPager');
  const tangCount = document.getElementById('tangBookCount');
  const tangForm = document.getElementById('tangBookSearch');

  function tangSyncUrl() {
    const tangParams = new URLSearchParams();
    if (tangState.categoryId) tangParams.set('categoryId', tangState.categoryId);
    if (tangState.kw) tangParams.set('kw', tangState.kw);
    if (tangState.page > 1) tangParams.set('page', tangState.page);
    const tangQuery = tangParams.toString();
    history.replaceState(null, '', `books.html${tangQuery ? `?${tangQuery}` : ''}`);
  }

  function tangBookCard(tangItem) {
    return `
      <a class="tang-book-card tang-reveal" href="book_detail.html?id=${tangItem.id}">
        <div class="tang-book-card-cover">
          <img src="${Tang.escapeHtml(tangItem.cover || 'images/tang_cover_book1.svg')}" alt="${Tang.escapeHtml(tangItem.title)}">
        </div>
        <div class="tang-book-card-body">
          <h3>${Tang.escapeHtml(tangItem.title)}</h3>
          <span class="tang-text-muted">${Tang.escapeHtml(tangItem.author)} · ${Tang.escapeHtml(tangItem.publisher)}</span>
          <div class="tang-book-foot">
            <span class="${tangItem.available ? 'tang-available' : 'tang-unavailable'}">${tangItem.available ? '可借阅' : '已借出'}</span>
            <span class="tang-text-muted">${Tang.escapeHtml(tangItem.category_name || '')}</span>
          </div>
        </div>
      </a>`;
  }

  async function tangLoadCategories() {
    try {
      const tangCategories = await Tang.api('/categories?type=book');
      tangCategories.forEach((tangCategory) => {
        const tangButton = document.createElement('button');
        tangButton.type = 'button';
        tangButton.className = `tang-tab ${tangState.categoryId === tangCategory.id ? 'is-active' : ''}`;
        tangButton.dataset.category = String(tangCategory.id);
        tangButton.textContent = tangCategory.name;
        tangTabs.appendChild(tangButton);
      });
      tangTabs.querySelector('[data-category="0"]').classList.toggle('is-active', tangState.categoryId === 0);
      tangTabs.addEventListener('click', (tangEvent) => {
        const tangButton = tangEvent.target.closest('.tang-tab');
        if (!tangButton) return;
        tangTabs.querySelectorAll('.tang-tab').forEach((tangNode) => tangNode.classList.remove('is-active'));
        tangButton.classList.add('is-active');
        tangState.categoryId = parseInt(tangButton.dataset.category, 10) || 0;
        tangState.page = 1;
        tangLoadList();
      });
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
    }
  }

  async function tangLoadList() {
    tangSyncUrl();
    tangList.innerHTML = '<div class="tang-skeleton" style="height:380px"></div><div class="tang-skeleton" style="height:380px"></div><div class="tang-skeleton" style="height:380px"></div><div class="tang-skeleton" style="height:380px"></div>';
    try {
      const tangQuery = new URLSearchParams({
        page: String(tangState.page),
        size: String(TANG_PAGE_SIZE)
      });
      if (tangState.categoryId) tangQuery.set('categoryId', String(tangState.categoryId));
      if (tangState.kw) tangQuery.set('kw', tangState.kw);

      const tangData = await Tang.api(`/books?${tangQuery.toString()}`);
      tangCount.textContent = tangState.kw
        ? `关键词「${tangState.kw}」共找到 ${tangData.total} 种馆藏`
        : `共 ${tangData.total} 种馆藏`;

      if (!tangData.list.length) {
        tangList.innerHTML = `
          <div class="tang-empty" style="grid-column:1/-1">
            <i class="tang-icon tang-icon-book"></i>
            <p>暂时没有符合条件的馆藏，换个分类或关键词试试</p>
          </div>`;
        tangPager.innerHTML = '';
        return;
      }

      tangList.innerHTML = tangData.list.map(tangBookCard).join('');
      Tang.reveal();
      Tang.pagination(tangPager, tangData, (tangPage) => {
        tangState.page = tangPage;
        tangLoadList();
        window.scrollTo({ top: 340, behavior: 'smooth' });
      });
    } catch (tangErr) {
      tangList.innerHTML = `<div class="tang-empty" style="grid-column:1/-1"><p>${Tang.escapeHtml(tangErr.message)}</p></div>`;
      Tang.toast(tangErr.message, 'error');
    }
  }

  if (tangForm) {
    tangForm.querySelector('input').value = tangState.kw;
    tangForm.addEventListener('submit', (tangEvent) => {
      tangEvent.preventDefault();
      tangState.kw = tangForm.querySelector('input').value.trim();
      tangState.page = 1;
      tangLoadList();
    });
  }

  tangLoadCategories().then(tangLoadList);
})();
