/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 首页 Canvas 背景动画
 * 金色粒子缓慢漂浮并以细线相连，形成图书馆星空般的氛围
 */
(function tangInitBackground() {
  const tangCanvas = document.getElementById('tang-bg-canvas');
  if (!tangCanvas) {
    console.error('[tang] 未找到背景画布元素 #tang-bg-canvas');
    return;
  }

  const tangCtx = tangCanvas.getContext('2d');
  const tangReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TANG_LINK_DISTANCE = 140;
  const TANG_MOUSE_DISTANCE = 170;

  let tangWidth = 0;
  let tangHeight = 0;
  let tangDpr = Math.min(window.devicePixelRatio || 1, 2);
  let tangParticles = [];
  let tangMouse = { tangX: -9999, tangY: -9999 };

  /** 按屏幕尺寸生成粒子 */
  function tangCreateParticles() {
    const tangCount = Math.max(38, Math.min(120, Math.round((tangWidth * tangHeight) / 18000)));
    tangParticles = [];
    for (let tangI = 0; tangI < tangCount; tangI += 1) {
      tangParticles.push({
        tangX: Math.random() * tangWidth,
        tangY: Math.random() * tangHeight,
        tangVx: (Math.random() - 0.5) * 0.28,
        tangVy: (Math.random() - 0.5) * 0.28,
        tangR: Math.random() * 1.6 + 0.7,
        tangAlpha: Math.random() * 0.5 + 0.28
      });
    }
  }

  /** 画布尺寸自适应 */
  function tangResize() {
    tangDpr = Math.min(window.devicePixelRatio || 1, 2);
    tangWidth = window.innerWidth;
    tangHeight = window.innerHeight;
    tangCanvas.width = Math.round(tangWidth * tangDpr);
    tangCanvas.height = Math.round(tangHeight * tangDpr);
    tangCanvas.style.width = `${tangWidth}px`;
    tangCanvas.style.height = `${tangHeight}px`;
    tangCtx.setTransform(tangDpr, 0, 0, tangDpr, 0, 0);
    tangCreateParticles();
  }

  /** 绘制一帧 */
  function tangDrawFrame() {
    tangCtx.clearRect(0, 0, tangWidth, tangHeight);

    // 粒子连线
    for (let tangI = 0; tangI < tangParticles.length; tangI += 1) {
      const tangP1 = tangParticles[tangI];

      for (let tangJ = tangI + 1; tangJ < tangParticles.length; tangJ += 1) {
        const tangP2 = tangParticles[tangJ];
        const tangDx = tangP1.tangX - tangP2.tangX;
        const tangDy = tangP1.tangY - tangP2.tangY;
        const tangDistance = Math.hypot(tangDx, tangDy);

        if (tangDistance < TANG_LINK_DISTANCE) {
          const tangOpacity = (1 - tangDistance / TANG_LINK_DISTANCE) * 0.16;
          tangCtx.strokeStyle = `rgba(217, 180, 108, ${tangOpacity})`;
          tangCtx.lineWidth = 0.7;
          tangCtx.beginPath();
          tangCtx.moveTo(tangP1.tangX, tangP1.tangY);
          tangCtx.lineTo(tangP2.tangX, tangP2.tangY);
          tangCtx.stroke();
        }
      }

      // 鼠标附近高亮
      const tangMouseDx = tangP1.tangX - tangMouse.tangX;
      const tangMouseDy = tangP1.tangY - tangMouse.tangY;
      const tangMouseDist = Math.hypot(tangMouseDx, tangMouseDy);

      if (tangMouseDist < TANG_MOUSE_DISTANCE) {
        const tangOpacity = (1 - tangMouseDist / TANG_MOUSE_DISTANCE) * 0.26;
        tangCtx.strokeStyle = `rgba(184, 64, 63, ${tangOpacity})`;
        tangCtx.lineWidth = 0.8;
        tangCtx.beginPath();
        tangCtx.moveTo(tangP1.tangX, tangP1.tangY);
        tangCtx.lineTo(tangMouse.tangX, tangMouse.tangY);
        tangCtx.stroke();
      }
    }

    // 粒子本体
    for (let tangK = 0; tangK < tangParticles.length; tangK += 1) {
      const tangP = tangParticles[tangK];
      tangCtx.beginPath();
      tangCtx.arc(tangP.tangX, tangP.tangY, tangP.tangR, 0, Math.PI * 2);
      tangCtx.fillStyle = `rgba(228, 200, 148, ${tangP.tangAlpha})`;
      tangCtx.fill();
    }
  }

  /** 更新粒子位置 */
  function tangUpdateParticles() {
    for (let tangI = 0; tangI < tangParticles.length; tangI += 1) {
      const tangP = tangParticles[tangI];
      tangP.tangX += tangP.tangVx;
      tangP.tangY += tangP.tangVy;

      if (tangP.tangX < 0 || tangP.tangX > tangWidth) tangP.tangVx *= -1;
      if (tangP.tangY < 0 || tangP.tangY > tangHeight) tangP.tangVy *= -1;

      tangP.tangX = Math.max(0, Math.min(tangWidth, tangP.tangX));
      tangP.tangY = Math.max(0, Math.min(tangHeight, tangP.tangY));
    }
  }

  /** 动画主循环 */
  function tangLoop() {
    tangUpdateParticles();
    tangDrawFrame();
    window.requestAnimationFrame(tangLoop);
  }

  tangResize();

  if (tangReduceMotion) {
    console.log('[tang] 检测到减弱动效偏好，背景动画以静态方式渲染');
    tangDrawFrame();
  } else {
    window.requestAnimationFrame(tangLoop);
  }

  window.addEventListener('resize', tangResize);
  window.addEventListener('mousemove', (tangEvent) => {
    tangMouse.tangX = tangEvent.clientX;
    tangMouse.tangY = tangEvent.clientY;
  });
  window.addEventListener('mouseleave', () => {
    tangMouse.tangX = -9999;
    tangMouse.tangY = -9999;
  });
})();
