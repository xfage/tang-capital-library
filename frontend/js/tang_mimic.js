/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 首都图书馆官网首页模仿页脚本
 * 仅包含：快捷入口卡片轮播、电子书/电子期刊轮播、公告 tab 切换、返回顶部
 * 无接口请求，无内联事件
 */
(function () {
  'use strict';

  var TANG_MIMIC_INTERVAL = 5000;

  function tangMimicQuery(tangSelector, tangScope) {
    return (tangScope || document).querySelector(tangSelector);
  }

  function tangMimicQueryAll(tangSelector, tangScope) {
    return Array.prototype.slice.call((tangScope || document).querySelectorAll(tangSelector));
  }

  /* ---------------- 通用轮播 ---------------- */

  /**
   * @param {Object} tangOptions track / dots / prev / next / step 计算函数
   */
  function tangMimicCreateCarousel(tangOptions) {
    var tangTrack = tangOptions.track;
    if (!tangTrack) return null;

    var tangItems = tangMimicQueryAll('.tang-mimic-card, .tang-mimic-media-item', tangTrack);
    if (tangItems.length < 2) return null;

    // 复制一份内容，保证任意位置都能填满可视区
    tangItems.forEach(function (tangItem) {
      tangTrack.appendChild(tangItem.cloneNode(true));
    });

    var tangCount = tangItems.length;
    var tangCurrent = 0;
    var tangTimer = null;
    var tangDots = tangOptions.dots || null;
    var tangDotButtons = [];
    var tangStepSize = tangOptions.step || 1;
    var tangPages = tangOptions.pages || Math.ceil(tangCount / tangStepSize);

    if (tangDots) {
      tangDots.innerHTML = '';
      for (var tangIndex = 0; tangIndex < tangPages; tangIndex++) {
        var tangButton = document.createElement('button');
        tangButton.type = 'button';
        tangButton.className = 'tang-mimic-dot' + (tangIndex === 0 ? ' is-active' : '');
        tangButton.setAttribute('aria-label', '第 ' + (tangIndex + 1) + ' 页');
        tangButton.setAttribute('data-tang-mimic-index', String(tangIndex * tangStepSize));
        tangDots.appendChild(tangButton);
        tangDotButtons.push(tangButton);
      }
    }

    function tangApplyTransform(tangAnimate) {
      var tangFirst = tangTrack.firstElementChild;
      if (!tangFirst) return;
      var tangGap = parseFloat(window.getComputedStyle(tangTrack).columnGap || '0') || 0;
      var tangStep = tangFirst.getBoundingClientRect().width + tangGap;
      tangTrack.style.transition = tangAnimate ? '' : 'none';
      tangTrack.style.transform = 'translate3d(' + (-tangStep * tangCurrent) + 'px, 0, 0)';
      if (!tangAnimate) {
        // 强制重排后再恢复过渡，避免跳变残留动画
        void tangTrack.offsetWidth;
        tangTrack.style.transition = '';
      }
    }

    function tangRefreshDots() {
      var tangActive = Math.floor((tangCurrent % tangCount) / tangStepSize) % tangPages;
      tangDotButtons.forEach(function (tangDot, tangDotIndex) {
        tangDot.classList.toggle('is-active', tangDotIndex === tangActive);
      });
    }

    function tangGoTo(tangTarget) {
      tangCurrent = tangTarget;
      if (tangCurrent > tangCount) {
        tangCurrent = tangCount;
      }
      if (tangCurrent < 0) {
        tangCurrent = 0;
      }
      tangApplyTransform(true);
      tangRefreshDots();
    }

    function tangNext() {
      if (tangCurrent >= tangCount) {
        tangCurrent = 0;
        tangApplyTransform(false);
      }
      tangGoTo(tangCurrent + tangStepSize);
    }

    function tangPrev() {
      if (tangCurrent <= 0) {
        tangCurrent = tangCount;
        tangApplyTransform(false);
      }
      tangGoTo(tangCurrent - tangStepSize);
    }

    tangTrack.addEventListener('transitionend', function () {
      if (tangCurrent >= tangCount) {
        tangCurrent = 0;
        tangApplyTransform(false);
      }
      tangRefreshDots();
    });

    function tangStart() {
      tangStop();
      tangTimer = window.setInterval(tangNext, TANG_MIMIC_INTERVAL);
    }

    function tangStop() {
      if (tangTimer) {
        window.clearInterval(tangTimer);
        tangTimer = null;
      }
    }

    if (tangOptions.prev) {
      tangOptions.prev.addEventListener('click', function () {
        tangPrev();
        tangStart();
      });
    }

    if (tangOptions.next) {
      tangOptions.next.addEventListener('click', function () {
        tangNext();
        tangStart();
      });
    }

    if (tangDots) {
      tangDots.addEventListener('click', function (tangEvent) {
        var tangTarget = tangEvent.target.closest('[data-tang-mimic-index]');
        if (!tangTarget) return;
        tangGoTo(Number(tangTarget.getAttribute('data-tang-mimic-index')));
        tangStart();
      });
    }

    var tangHoverBox = tangOptions.hoverBox || tangTrack.parentNode;
    if (tangHoverBox) {
      tangHoverBox.addEventListener('mouseenter', tangStop);
      tangHoverBox.addEventListener('mouseleave', tangStart);
    }

    tangApplyTransform(false);
    tangStart();

    return { next: tangNext, prev: tangPrev };
  }

  /* ---------------- 公告 / 采购公示 tab ---------------- */

  function tangMimicInitTabs() {
    tangMimicQueryAll('[data-tang-mimic-tab]').forEach(function (tangTab) {
      tangTab.addEventListener('click', function () {
        var tangPaneId = tangTab.getAttribute('data-tang-mimic-tab');
        var tangGroup = tangTab.closest('.tang-mimic-panel-head');
        if (!tangGroup) return;

        tangMimicQueryAll('[data-tang-mimic-tab]', tangGroup).forEach(function (tangButton) {
          tangButton.classList.toggle('is-active', tangButton === tangTab);
        });

        var tangBody = tangTab.closest('.tang-mimic-panel').querySelector('.tang-mimic-panel-body');
        if (!tangBody) return;
        tangMimicQueryAll('.tang-mimic-pane', tangBody).forEach(function (tangPane) {
          tangPane.classList.toggle('is-active', tangPane.id === tangPaneId);
        });
      });
    });
  }

  /* ---------------- 检索表单（跳转站内搜索页） ---------------- */

  function tangMimicInitSearch() {
    var tangForm = document.getElementById('tangMimicSearchForm');
    if (tangForm) {
      tangForm.addEventListener('submit', function (tangEvent) {
        tangEvent.preventDefault();
        var tangInput = tangForm.querySelector('input[name="kw"]');
        var tangValue = tangInput ? tangInput.value.trim() : '';
        if (!tangValue) {
          if (tangInput) tangInput.focus();
          return;
        }
        window.location.href = 'search.html?kw=' + encodeURIComponent(tangValue);
      });
    }

    var tangFaqForm = document.getElementById('tangMimicFaqForm');
    if (tangFaqForm) {
      tangFaqForm.addEventListener('submit', function (tangEvent) {
        tangEvent.preventDefault();
      });
    }
  }

  /* ---------------- 返回顶部 ---------------- */

  function tangMimicInitBackTop() {
    var tangButton = document.getElementById('tangMimicTop');
    if (!tangButton) return;

    function tangToggle() {
      tangButton.classList.toggle('is-visible', window.pageYOffset > 400);
    }

    window.addEventListener('scroll', tangToggle, { passive: true });
    tangButton.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    tangToggle();
  }

  /* ---------------- 初始化 ---------------- */

  /** 静态托管（GitHub Pages）没有后端，「返回本站」回到项目入口页 */
  function tangMimicFixStaticBack() {
    if (!/\.github\.io$/i.test(location.hostname)) return;
    var tangBack = document.getElementById('tangMimicBack');
    if (tangBack) tangBack.setAttribute('href', '../');
  }

  function tangMimicInit() {
    tangMimicCreateCarousel({
      track: document.getElementById('tangMimicCardTrack'),
      dots: document.getElementById('tangMimicCardDots'),
      prev: document.getElementById('tangMimicCardPrev'),
      next: document.getElementById('tangMimicCardNext'),
      hoverBox: document.querySelector('.tang-mimic-hero'),
      step: 5,
      pages: 2
    });

    tangMimicQueryAll('[data-tang-mimic-media]').forEach(function (tangBox) {
      tangMimicCreateCarousel({
        track: tangMimicQuery('.tang-mimic-media-track', tangBox),
        dots: tangMimicQuery('.tang-mimic-card-dots', tangBox),
        hoverBox: tangBox
      });
    });

    tangMimicInitTabs();
    tangMimicInitSearch();
    tangMimicInitBackTop();
    tangMimicFixStaticBack();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tangMimicInit);
  } else {
    tangMimicInit();
  }
})();
