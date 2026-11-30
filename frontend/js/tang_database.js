/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 数据库连接测试页脚本
 * 提交用户名/密码到 POST /api/db/connect，成功与失败均在页面提示并输出到控制台
 */
(function tangInitDatabasePage() {
  const tangApiBase = window.location.protocol === 'file:' ? 'http://localhost:9303' : '';

  const tangForm = document.getElementById('tang-db-form');
  const tangUserInput = document.getElementById('tang-user');
  const tangPasswordInput = document.getElementById('tang-password');
  const tangSubmitBtn = document.getElementById('tang-db-submit');
  const tangResetBtn = document.getElementById('tang-db-reset');
  const tangResultBox = document.getElementById('tang-db-result');
  const tangResultTitle = document.getElementById('tang-db-result-title');
  const tangResultDetail = document.getElementById('tang-db-result-detail');
  const tangResultList = document.getElementById('tang-db-result-list');

  /** 展示提示框 */
  function tangShowResult(tangType, tangTitle, tangDetail, tangItems) {
    tangResultBox.hidden = false;
    tangResultBox.classList.remove('tang-alert--success', 'tang-alert--error');
    tangResultBox.classList.add(tangType === 'success' ? 'tang-alert--success' : 'tang-alert--error');
    tangResultTitle.textContent = tangTitle;
    tangResultDetail.textContent = tangDetail || '';
    tangResultList.innerHTML = '';

    (tangItems || []).forEach((tangItem) => {
      const tangLi = document.createElement('li');
      const tangLabel = document.createElement('span');
      const tangValue = document.createElement('span');
      tangLabel.textContent = tangItem.tangLabel;
      tangValue.textContent = tangItem.tangValue;
      tangLi.appendChild(tangLabel);
      tangLi.appendChild(tangValue);
      tangResultList.appendChild(tangLi);
    });
  }

  /** 隐藏提示框 */
  function tangHideResult() {
    tangResultBox.hidden = true;
    tangResultList.innerHTML = '';
  }

  /** 提交连接请求 */
  async function tangConnect(tangEvent) {
    tangEvent.preventDefault();

    const tangUser = tangUserInput.value.trim();
    const tangPassword = tangPasswordInput.value;

    if (!tangUser || !tangPassword) {
      console.warn('[tang] 用户名或密码为空，已阻止提交');
      tangShowResult('error', '请填写完整信息', '用户名和密码均不能为空。');
      return;
    }

    tangSubmitBtn.disabled = true;
    tangSubmitBtn.textContent = '连接中…';
    tangHideResult();

    try {
      const tangResponse = await fetch(`${tangApiBase}/api/db/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tangUser, tangPassword })
      });
      const tangResult = await tangResponse.json();
      console.log('[tang] POST /api/db/connect 返回：', tangResult);

      if (tangResult.code === 0) {
        const tangData = tangResult.data;
        tangShowResult('success', tangResult.msg, '连接信息如下：', [
          { tangLabel: '登录用户', tangValue: tangData.tangUser },
          { tangLabel: '数据库主机', tangValue: tangData.tangHost },
          { tangLabel: '目标数据库', tangValue: tangData.tangDatabase },
          { tangLabel: 'MySQL 版本', tangValue: tangData.tangServerVersion },
          { tangLabel: '数据表数量', tangValue: `${tangData.tangTableCount} 张` },
          { tangLabel: '连接耗时', tangValue: `${tangData.tangCostMs} ms` }
        ]);
      } else {
        console.error('[tang] 数据库连接失败：', tangResult);
        tangShowResult('error', tangResult.msg, `错误码：${tangResult.data ? tangResult.data.tangErrorCode : 'UNKNOWN'}` +
          (tangResult.data && tangResult.data.tangErrorDetail ? `　详细信息：${tangResult.data.tangErrorDetail}` : ''));
      }
    } catch (tangErr) {
      console.error('[tang] POST /api/db/connect 请求异常：', tangErr);
      tangShowResult('error', '请求失败', `无法访问后端接口，请确认服务已在 9303 端口启动。${tangErr.message}`);
    } finally {
      tangSubmitBtn.disabled = false;
      tangSubmitBtn.textContent = '连接数据库';
    }
  }

  tangForm.addEventListener('submit', tangConnect);

  tangResetBtn.addEventListener('click', () => {
    tangHideResult();
    console.log('[tang] 表单已重置');
  });
})();
