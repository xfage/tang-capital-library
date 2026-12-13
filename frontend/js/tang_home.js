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

  // 静态托管（如 GitHub Pages）没有后端接口，用内置示例数据保证首页完整展示
  const tangIsStaticHost = /\.github\.io$/i.test(location.hostname) || location.protocol === 'file:';
  const tangDemoActivities = [
    {
      id: 1, category_name: '讲座', title: '京韵书香：北京中轴线的历史文脉',
      cover: 'images/activities/tang_activity_1.jpg',
      summary: '从永定门到钟鼓楼，一条中轴线串起北京城七百年的营造智慧。本期讲座结合馆藏舆图与老照片，讲述中轴线背后的城市故事。',
      start_time: '2026-12-05 14:00:00', location: '首图报告厅（一层东侧）'
    },
    {
      id: 2, category_name: '展览', title: '数字阅读体验展：从竹简到电子书',
      cover: 'images/activities/tang_activity_2.jpg',
      summary: '一次跨越两千年的阅读媒介之旅。展览以实物、互动屏与馆藏文献相结合，呈现书写与阅读方式的演变。',
      start_time: '2026-12-06 09:00:00', location: '一层展览厅'
    },
    {
      id: 3, category_name: '少儿', title: '少儿绘本剧场《小种子旅行记》',
      cover: 'images/activities/tang_activity_3.jpg',
      summary: '用绘本、音乐与手偶讲述一颗小种子的四季旅程，适合 4—8 岁儿童与家长共同参与。',
      start_time: '2026-12-07 10:00:00', location: '少儿阅览区故事屋'
    }
  ];
  const tangDemoBooks = [
    {
      id: 1, title: '北京城记', author: '王军', cover: 'images/books/tang_book_1.jpg',
      available: 1, views: 421
    },
    {
      id: 2, title: '红楼梦', author: '曹雪芹', cover: 'images/books/tang_book_2.jpg',
      available: 1, views: 962
    },
    {
      id: 3, title: '平凡的世界', author: '路遥', cover: 'images/books/tang_book_3.jpg',
      available: 1, views: 738
    },
    {
      id: 4, title: '万物简史', author: '比尔·布莱森', cover: 'images/books/tang_book_4.jpg',
      available: 1, views: 356
    }
  ];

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
      if (tangIsStaticHost) {
        // 静态预览：接口不可用时展示内置示例数据，不弹错误提示
        tangActivityBox.innerHTML = tangDemoActivities.map(tangActivityCard).join('');
        tangBookBox.innerHTML = tangDemoBooks.map(tangBookCard).join('');
        Tang.reveal();
        console.warn('[tang] 静态预览模式：后端接口不可用，已改用内置示例数据');
        return;
      }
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
