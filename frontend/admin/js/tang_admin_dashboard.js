/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 仪表盘脚本：统计卡片、三个 ECharts 图表（活动分类柱状图 / 馆藏分类饼图 / 近 7 天新增折线图）
 * 以及浏览量 Top5 活动与馆藏列表，全部数据来自 /api/admin/stats/overview
 */
(async function tangDashboardPageInit() {
  'use strict';

  const tangUser = await TangAdmin.init('dashboard');
  if (!tangUser) return;

  const TANG_CHART_COLORS = ['#8c1c13', '#c9a063', '#4f7b8c', '#a8452f', '#6f8f6a', '#7d6a4f', '#b98a5e'];
  const tangChartMap = {};

  const tangStatsBox = document.getElementById('tangDashStats');
  const tangRefreshBtn = document.getElementById('tangDashRefresh');

  /* ---------------- 图表实例 ---------------- */

  function tangChart(tangElementId) {
    const tangElement = document.getElementById(tangElementId);
    if (!tangElement || !window.echarts) return null;
    if (!tangChartMap[tangElementId]) {
      tangChartMap[tangElementId] = window.echarts.init(tangElement);
    }
    return tangChartMap[tangElementId];
  }

  function tangEmptyChart(tangInstance) {
    if (!tangInstance) return;
    tangInstance.clear();
    tangInstance.setOption({
      title: {
        text: '暂无数据',
        left: 'center',
        top: 'middle',
        textStyle: { color: '#a89a86', fontSize: 13, fontWeight: 'normal' }
      }
    });
  }

  /* ---------------- 统计卡片 ---------------- */

  function tangRenderStats(tangTotals) {
    if (!tangStatsBox) return;
    const tangItems = [
      { tone: 'activity', icon: 'tang-icon-calendar', label: '活动总数', value: tangTotals.activity },
      { tone: 'book', icon: 'tang-icon-book', label: '馆藏总数', value: tangTotals.book },
      { tone: 'user', icon: 'tang-icon-user', label: '注册用户', value: tangTotals.user },
      { tone: 'comment', icon: 'tang-icon-chat', label: '待审评论', value: tangTotals.comment }
    ];

    tangStatsBox.innerHTML = tangItems.map((tangItem) => `
      <div class="tang-admin-stat is-${tangItem.tone}">
        <span class="tang-admin-stat-icon"><i class="tang-icon ${tangItem.icon}"></i></span>
        <span class="tang-admin-stat-body">
          <span class="tang-admin-stat-num">${Number(tangItem.value || 0).toLocaleString('zh-CN')}</span>
          <span class="tang-admin-stat-label">${tangItem.label}</span>
        </span>
      </div>`).join('');
  }

  /* ---------------- 活动分类柱状图 ---------------- */

  function tangRenderActivityCategory(tangList) {
    const tangInstance = tangChart('tangChartActivityCategory');
    if (!tangInstance) return;
    if (!tangList || !tangList.length) {
      tangEmptyChart(tangInstance);
      return;
    }

    const tangNames = tangList.map((tangItem) => tangItem.name);
    const tangCounts = tangList.map((tangItem) => Number(tangItem.count || 0));
    tangInstance.clear();
    tangInstance.setOption({
      grid: { left: 46, right: 20, top: 28, bottom: 40 },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: {
        type: 'category',
        data: tangNames,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e7ded1' } },
        axisLabel: { color: '#7c7368', fontSize: 12, interval: 0, rotate: tangNames.length > 4 ? 20 : 0 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: '#f1e9dc' } },
        axisLabel: { color: '#9a8f80', fontSize: 12 }
      },
      series: [{
        name: '活动数量',
        type: 'bar',
        data: tangCounts,
        barMaxWidth: 26,
        itemStyle: {
          borderRadius: [5, 5, 0, 0],
          color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#a83a2b' },
            { offset: 1, color: '#8c1c13' }
          ])
        },
        label: { show: true, position: 'top', color: '#8a7b68', fontSize: 11 }
      }]
    });
  }

  /* ---------------- 馆藏分类饼图 ---------------- */

  function tangRenderBookCategory(tangList) {
    const tangInstance = tangChart('tangChartBookCategory');
    if (!tangInstance) return;
    if (!tangList || !tangList.length) {
      tangEmptyChart(tangInstance);
      return;
    }

    tangInstance.clear();
    tangInstance.setOption({
      color: TANG_CHART_COLORS,
      tooltip: { trigger: 'item', formatter: '{b}：{c} 种（{d}%）' },
      legend: {
        bottom: 0,
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        textStyle: { color: '#7c7368', fontSize: 12 }
      },
      series: [{
        name: '馆藏分类',
        type: 'pie',
        radius: ['36%', '62%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fffdf8', borderWidth: 2 },
        label: { color: '#5c5348', fontSize: 12, formatter: '{b}\n{c}' },
        labelLine: { length: 8, length2: 8 },
        data: tangList.map((tangItem) => ({ name: tangItem.name, value: Number(tangItem.count || 0) }))
      }]
    });
  }

  /* ---------------- 近 7 天新增折线图 ---------------- */

  function tangRenderTrend(tangList) {
    const tangInstance = tangChart('tangChartTrend');
    if (!tangInstance) return;
    if (!tangList || !tangList.length) {
      tangEmptyChart(tangInstance);
      return;
    }

    tangInstance.clear();
    tangInstance.setOption({
      color: ['#8c1c13', '#c9a063'],
      tooltip: { trigger: 'axis' },
      legend: {
        top: 0,
        right: 8,
        icon: 'roundRect',
        itemWidth: 10,
        itemHeight: 6,
        textStyle: { color: '#7c7368', fontSize: 12 }
      },
      grid: { left: 46, right: 20, top: 42, bottom: 34 },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: tangList.map((tangItem) => tangItem.date),
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e7ded1' } },
        axisLabel: { color: '#7c7368', fontSize: 12 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: '#f1e9dc' } },
        axisLabel: { color: '#9a8f80', fontSize: 12 }
      },
      series: [
        {
          name: '新增活动',
          type: 'line',
          smooth: true,
          symbolSize: 6,
          data: tangList.map((tangItem) => Number(tangItem.activity || 0)),
          lineStyle: { width: 2.5 },
          areaStyle: { opacity: 0.12 }
        },
        {
          name: '新增馆藏',
          type: 'line',
          smooth: true,
          symbolSize: 6,
          data: tangList.map((tangItem) => Number(tangItem.book || 0)),
          lineStyle: { width: 2.5 },
          areaStyle: { opacity: 0.12 }
        }
      ]
    });
  }

  /* ---------------- Top5 榜单 ---------------- */

  function tangRenderRank(tangBoxId, tangList, tangEmptyText) {
    const tangBox = document.getElementById(tangBoxId);
    if (!tangBox) return;
    if (!tangList || !tangList.length) {
      tangBox.innerHTML = `<div class="tang-admin-empty"><i class="tang-icon tang-icon-eye"></i>${Tang.escapeHtml(tangEmptyText)}</div>`;
      return;
    }

    tangBox.innerHTML = tangList.map((tangItem, tangIndex) => `
      <div class="tang-admin-rank-item">
        <span class="tang-admin-rank-num">${tangIndex + 1}</span>
        <span class="tang-admin-rank-title" title="${Tang.escapeHtml(tangItem.title)}">${Tang.escapeHtml(tangItem.title)}</span>
        <span class="tang-admin-rank-views"><i class="tang-icon tang-icon-eye"></i>${Number(tangItem.views || 0).toLocaleString('zh-CN')}</span>
      </div>`).join('');
  }

  /* ---------------- 数据加载 ---------------- */

  async function tangLoadStats() {
    if (tangRefreshBtn) tangRefreshBtn.disabled = true;
    try {
      const tangData = await Tang.api('/admin/stats/overview');
      console.log('[tang] 仪表盘数据：', tangData);

      tangRenderStats(tangData.totals || {});
      tangRenderActivityCategory(tangData.activityCategories);
      tangRenderBookCategory(tangData.bookCategories);
      tangRenderTrend(tangData.trend);
      tangRenderRank('tangTopActivities', tangData.topActivities, '暂无活动浏览数据');
      tangRenderRank('tangTopBooks', tangData.topBooks, '暂无馆藏浏览数据');
    } catch (tangErr) {
      Tang.toast(tangErr.message, 'error');
      console.error('[tang] 仪表盘数据加载失败：', tangErr);
      const tangRankBox = document.getElementById('tangTopActivities');
      if (tangRankBox) {
        tangRankBox.innerHTML = '<div class="tang-admin-empty">数据加载失败，请稍后重试</div>';
      }
      const tangBookBox = document.getElementById('tangTopBooks');
      if (tangBookBox) {
        tangBookBox.innerHTML = '<div class="tang-admin-empty">数据加载失败，请稍后重试</div>';
      }
    } finally {
      if (tangRefreshBtn) tangRefreshBtn.disabled = false;
    }
  }

  if (tangRefreshBtn) {
    tangRefreshBtn.addEventListener('click', () => {
      tangLoadStats();
      Tang.toast('已刷新仪表盘数据', 'info');
    });
  }

  let tangResizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(tangResizeTimer);
    tangResizeTimer = setTimeout(() => {
      Object.keys(tangChartMap).forEach((tangKey) => tangChartMap[tangKey].resize());
    }, 160);
  });

  await tangLoadStats();
})();
