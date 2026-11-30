/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 首页脚本
 * 调用后端接口，并把返回数据与错误统一输出到浏览器控制台
 */
(function tangInitIndexPage() {
  // 直接双击打开 html 时，回退到本地 9303 端口
  const tangApiBase = window.location.protocol === 'file:' ? 'http://localhost:9303' : '';

  const tangStatusDot = document.querySelector('.tang-dot');
  const tangStatusText = document.getElementById('tang-api-status-text');
  const tangApiList = document.getElementById('tang-api-list');

  /** 更新顶部接口状态 */
  function tangSetStatus(tangOk, tangText) {
    if (tangStatusDot) {
      tangStatusDot.classList.remove('tang-dot--ok', 'tang-dot--error');
      tangStatusDot.classList.add(tangOk ? 'tang-dot--ok' : 'tang-dot--error');
    }
    if (tangStatusText) {
      tangStatusText.textContent = tangText;
    }
  }

  /** 在接口清单中追加一条 */
  function tangAddApiRow(tangMethod, tangPath, tangStateText, tangStateClass) {
    if (!tangApiList) return;
    const tangLi = document.createElement('li');
    tangLi.innerHTML = `
      <span class="tang-api__method">${tangMethod}</span>
      <span class="tang-api__path">${tangPath}</span>
      <span class="tang-api__state ${tangStateClass}">${tangStateText}</span>
    `;
    tangApiList.appendChild(tangLi);
  }

  /** 统一请求方法 */
  async function tangRequest(tangPath) {
    const tangResponse = await fetch(`${tangApiBase}${tangPath}`);
    const tangResult = await tangResponse.json();
    return tangResult;
  }

  /** 加载项目信息 */
  async function tangLoadSiteInfo() {
    try {
      const tangResult = await tangRequest('/api/site/info');
      console.log('[tang] GET /api/site/info 返回：', tangResult);
      tangAddApiRow('GET', '/api/site/info', tangResult.code === 0 ? '调用成功' : `失败：${tangResult.msg}`, tangResult.code === 0 ? 'tang-api__state--ok' : 'tang-api__state--error');
    } catch (tangErr) {
      console.error('[tang] GET /api/site/info 请求异常：', tangErr);
      tangAddApiRow('GET', '/api/site/info', '请求异常', 'tang-api__state--error');
    }
  }

  /** 加载健康检查 */
  async function tangLoadHealth() {
    try {
      const tangResult = await tangRequest('/api/health');
      console.log('[tang] GET /api/health 返回：', tangResult);
      const tangDbState = tangResult.data && tangResult.data.tangDbConnected ? '数据库已连接' : '数据库未连接';
      tangSetStatus(tangResult.code === 0, tangResult.code === 0 ? `后端在线 · ${tangDbState}` : '后端异常');
      tangAddApiRow('GET', '/api/health', tangResult.code === 0 ? tangDbState : `失败：${tangResult.msg}`, tangResult.code === 0 ? 'tang-api__state--ok' : 'tang-api__state--error');
    } catch (tangErr) {
      console.error('[tang] GET /api/health 请求异常：', tangErr);
      tangSetStatus(false, '后端未连接');
      tangAddApiRow('GET', '/api/health', '请求异常', 'tang-api__state--error');
    }
  }

  tangLoadSiteInfo();
  tangLoadHealth();
})();
