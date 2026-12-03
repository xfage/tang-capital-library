/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 首页脚本：轮播图、近期活动与馆藏推荐渲染、数字滚动
 */
(function () {
  'use strict';

  Tang.init({ active: 'home' });

  /* ---------------- 轮播图 ---------------- */
  const tangTrack = document.getElementById('tangCarouselTrack');
  const tangDots = document.getElementById('tangCarouselDots');
  const tangCarousel = document.getElementById('tangCarousel');

  if (tangTrack && tangDots) {
    const tangTotal = tangTrack.children.length;
    let tangIndex = 0;
    let tangTimer = null;

    for (let tangCursor = 0; tangCursor < tangTotal; tangCursor += 1) {
      const tangDot = document.createElement('button');
      tangDot.type = 'button';
      tangDot.setAttribute('aria-label', `第 ${tangCursor + 1} 张`);
      if (tangCursor === 0) tangDot.classList.add('is-active');
      tangDot.addEventListener('click', () => tangGoTo(tangCursor));
      tangDots.appendChild(tangDot);
    }

    function tangUpdate() {
      tangTrack.style.transform = `translateX(-${tangIndex * 100}%)`;
      Array.from(tangDots.children).forEach((tangDot, tangDotIndex) => {
        tangDot.classList.toggle('is-active', tangDotIndex === tangIndex);
      });
    }

    function tangGoTo(tangTargetIndex) {
      tangIndex = (tangTargetIndex + tangTotal) % tangTotal;
      tangUpdate();
    }

    function tangStartAuto() {
      clearInterval(tangTimer);
      tangTimer = setInterval(() => tangGoTo(tangIndex + 1), 5500);
    }

    document.getElementById('tangCarouselPrev').addEventListener('click', () => {
      tangGoTo(tangIndex - 1);
      tangStartAuto();
    });
    document.getElementById('tangCarouselNext').addEventListener('click', () => {
      tangGoTo(tangIndex + 1);
      tangStartAuto();
    });
    tangCarousel.addEventListener('mouseenter', () => clearInterval(tangTimer));
    tangCarousel.addEventListener('mouseleave', tangStartAuto);
    tangStartAuto();
  }

  /* ---------------- 数据渲染 ---------------- */
  const tangActivityBox = document.getElementById('tangHomeActivities');
  const tangBookBox = document.getElementById('tangHomeBooks');

  function tangActivityCard(tangItem) {
    return `
      <a class="tang-card" href="activity_detail.html?id=${tangItem.id}">
        <div class="tang-card-cover">
          <span class="tang-card-tag">${Tang.escapeHtml(tangItem.category_name || '活动')}</span>
          <img src="${Tang.escapeHtml(tangItem.cover || 'images/tang_cover_reading.svg')}" alt="${Tang.escapeHtml(tangItem.title)}">
        </div>
        <div class="tang-card-body">
          <h3 class="tang-card-title">${Tang.escapeHtml(tangItem.title)}</h3>
          <p class="tang-card-summary">${Tang.escapeHtml(tangItem.summary)}</p>
          <div class="tang-card-meta">
            <span><i class="tang-icon tang-icon-calendar"></i>${Tang.formatDateTime(tangItem.start_time)}</span>
            <span><i class="tang-icon tang-icon-location"></i>${Tang.escapeHtml(tangItem.location)}</span>
          </div>
        </div>
      </a>`;
  }

  function tangBookCard(tangItem) {
    return `
      <a class="tang-book-card" href="book_detail.html?id=${tangItem.id}">
        <div class="tang-book-card-cover">
          <img src="${Tang.escapeHtml(tangItem.cover || 'images/tang_cover_book1.svg')}" alt="${Tang.escapeHtml(tangItem.title)}">
        </div>
        <div class="tang-book-card-body">
          <h3>${Tang.escapeHtml(tangItem.title)}</h3>
          <span class="tang-text-muted">${Tang.escapeHtml(tangItem.author)}</span>
          <div class="tang-book-foot">
            <span class="${tangItem.available ? 'tang-available' : 'tang-unavailable'}">${tangItem.available ? '可借阅' : '已借出'}</span>
            <span class="tang-text-muted">${tangItem.views} 次浏览</span>
          </div>
        </div>
      </a>`;
  }

  async function tangLoadHomeData() {
    try {
      const [tangActivities, tangBooks] = await Promise.all([
        Tang.api('/activities?page=1&size=3'),
        Tang.api('/books?page=1&size=4')
      ]);
      tangActivityBox.innerHTML = tangActivities.list.map(tangActivityCard).join('');
      tangBookBox.innerHTML = tangBooks.list.map(tangBookCard).join('');
      Tang.reveal();
    } catch (tangErr) {
      tangActivityBox.innerHTML = `<div class="tang-empty" style="grid-column:1/-1"><i class="tang-icon tang-icon-calendar"></i><p>${Tang.escapeHtml(tangErr.message)}</p></div>`;
      tangBookBox.innerHTML = '';
      Tang.toast(tangErr.message, 'error');
    }
  }

  tangLoadHomeData();

  /* ---------------- 数字滚动 ---------------- */
  const tangReduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tangStatsBand = document.getElementById('tangStatsBand');
  if (tangStatsBand && tangReduceMotion) {
    tangStatsBand.querySelectorAll('[data-count]').forEach((tangNode) => {
      tangNode.textContent = Number(tangNode.dataset.count).toLocaleString('zh-CN');
    });
  } else if (tangStatsBand && 'IntersectionObserver' in window) {
    const tangStatObserver = new IntersectionObserver((tangEntries) => {
      tangEntries.forEach((tangEntry) => {
        if (!tangEntry.isIntersecting) return;
        tangStatsBand.querySelectorAll('[data-count]').forEach((tangNode) => {
          Tang.countUp(tangNode, parseInt(tangNode.dataset.count, 10), 1500);
        });
        tangStatObserver.unobserve(tangStatsBand);
      });
    }, { threshold: 0.4 });
    tangStatObserver.observe(tangStatsBand);

    // 兜底：若进入视口未触发，2.4 秒后直接显示目标数字
    setTimeout(() => {
      tangStatsBand.querySelectorAll('[data-count]').forEach((tangNode) => {
        if (tangNode.textContent === '0') {
          tangNode.textContent = Number(tangNode.dataset.count).toLocaleString('zh-CN');
        }
      });
    }, 2400);
  }
})();
