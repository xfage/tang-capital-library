/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 首页轮播区 Canvas 粒子动画
 * 使用 requestAnimationFrame 持续绘制，粒子靠近时连线；窗口尺寸变化时自动重建
 */
(function () {
  'use strict';

  const tangCanvas = document.getElementById('tangHeroCanvas');
  if (!tangCanvas) return;

  // 尊重系统「减少动态效果」设置
  const tangReduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tangReduceMotion) return;

  const tangCtx = tangCanvas.getContext('2d');
  const TANG_PARTICLE_COUNT = 38;
  const TANG_LINK_DISTANCE = 130;

  let tangParticles = [];
  let tangWidth = 0;
  let tangHeight = 0;
  let tangAnimationId = 0;

  function tangResize() {
    const tangRect = tangCanvas.parentElement.getBoundingClientRect();
    const tangRatio = window.devicePixelRatio || 1;
    tangWidth = tangRect.width;
    tangHeight = tangRect.height;
    tangCanvas.width = tangWidth * tangRatio;
    tangCanvas.height = tangHeight * tangRatio;
    tangCanvas.style.width = `${tangWidth}px`;
    tangCanvas.style.height = `${tangHeight}px`;
    tangCtx.setTransform(tangRatio, 0, 0, tangRatio, 0, 0);

    tangParticles = Array.from({ length: TANG_PARTICLE_COUNT }).map(() => ({
      x: Math.random() * tangWidth,
      y: Math.random() * tangHeight,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 1.8 + 0.8
    }));
  }

  function tangDraw() {
    tangCtx.clearRect(0, 0, tangWidth, tangHeight);

    tangParticles.forEach((tangParticle) => {
      tangParticle.x += tangParticle.vx;
      tangParticle.y += tangParticle.vy;
      if (tangParticle.x < 0 || tangParticle.x > tangWidth) tangParticle.vx *= -1;
      if (tangParticle.y < 0 || tangParticle.y > tangHeight) tangParticle.vy *= -1;

      tangCtx.beginPath();
      tangCtx.arc(tangParticle.x, tangParticle.y, tangParticle.radius, 0, Math.PI * 2);
      tangCtx.fillStyle = 'rgba(244, 226, 196, 0.55)';
      tangCtx.fill();
    });

    for (let tangIndex = 0; tangIndex < tangParticles.length; tangIndex += 1) {
      for (let tangNext = tangIndex + 1; tangNext < tangParticles.length; tangNext += 1) {
        const tangA = tangParticles[tangIndex];
        const tangB = tangParticles[tangNext];
        const tangDistance = Math.hypot(tangA.x - tangB.x, tangA.y - tangB.y);
        if (tangDistance > TANG_LINK_DISTANCE) continue;
        tangCtx.beginPath();
        tangCtx.moveTo(tangA.x, tangA.y);
        tangCtx.lineTo(tangB.x, tangB.y);
        tangCtx.strokeStyle = `rgba(244, 226, 196, ${0.16 * (1 - tangDistance / TANG_LINK_DISTANCE)})`;
        tangCtx.lineWidth = 1;
        tangCtx.stroke();
      }
    }

    tangAnimationId = requestAnimationFrame(tangDraw);
  }

  tangResize();
  tangDraw();

  const tangHandleResize = () => {
    cancelAnimationFrame(tangAnimationId);
    tangResize();
    tangDraw();
  };
  window.addEventListener('resize', tangHandleResize);

  // 页面隐藏时暂停动画，降低资源占用
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(tangAnimationId);
    } else {
      tangAnimationId = requestAnimationFrame(tangDraw);
    }
  });
})();
