/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * Canvas 分享海报
 * 纯本地绘制：渐变背景、装饰图形、标题自动换行、活动信息、站点标识
 * 导出 PNG 使用 canvas.toDataURL，不依赖任何第三方（如 html2canvas）
 */
(function () {
  'use strict';

  const TANG_POSTER_WIDTH = 750;
  const TANG_POSTER_HEIGHT = 1000;

  function tangRoundRect(tangCtx, tangX, tangY, tangWidth, tangHeight, tangRadius) {
    const tangR = Math.min(tangRadius, tangWidth / 2, tangHeight / 2);
    tangCtx.beginPath();
    tangCtx.moveTo(tangX + tangR, tangY);
    tangCtx.arcTo(tangX + tangWidth, tangY, tangX + tangWidth, tangY + tangHeight, tangR);
    tangCtx.arcTo(tangX + tangWidth, tangY + tangHeight, tangX, tangY + tangHeight, tangR);
    tangCtx.arcTo(tangX, tangY + tangHeight, tangX, tangY, tangR);
    tangCtx.arcTo(tangX, tangY, tangX + tangWidth, tangY, tangR);
    tangCtx.closePath();
  }

  /** 按字符换行，返回实际绘制的行数 */
  function tangWrapText(tangCtx, tangText, tangX, tangY, tangMaxWidth, tangLineHeight, tangMaxLines) {
    const tangChars = String(tangText || '').split('');
    let tangLine = '';
    let tangLineIndex = 0;
    for (let tangIndex = 0; tangIndex < tangChars.length; tangIndex += 1) {
      const tangTest = tangLine + tangChars[tangIndex];
      if (tangCtx.measureText(tangTest).width > tangMaxWidth && tangLine) {
        tangCtx.fillText(tangLine, tangX, tangY + tangLineIndex * tangLineHeight);
        tangLineIndex += 1;
        tangLine = tangChars[tangIndex];
        if (tangMaxLines && tangLineIndex >= tangMaxLines - 1) {
          tangLine += tangChars.slice(tangIndex + 1).join('');
          break;
        }
      } else {
        tangLine = tangTest;
      }
    }
    tangCtx.fillText(tangLine, tangX, tangY + tangLineIndex * tangLineHeight);
    return tangLineIndex + 1;
  }

  function tangDrawPoster(tangData) {
    const tangCanvas = document.createElement('canvas');
    tangCanvas.width = TANG_POSTER_WIDTH;
    tangCanvas.height = TANG_POSTER_HEIGHT;
    const tangCtx = tangCanvas.getContext('2d');

    // 背景：绛红渐变 + 金线装饰
    const tangGradient = tangCtx.createLinearGradient(0, 0, TANG_POSTER_WIDTH, TANG_POSTER_HEIGHT);
    tangGradient.addColorStop(0, '#5d100b');
    tangGradient.addColorStop(0.55, '#8c1c13');
    tangGradient.addColorStop(1, '#b0502f');
    tangCtx.fillStyle = tangGradient;
    tangCtx.fillRect(0, 0, TANG_POSTER_WIDTH, TANG_POSTER_HEIGHT);

    tangCtx.save();
    tangCtx.globalAlpha = 0.1;
    tangCtx.strokeStyle = '#f4e2c4';
    tangCtx.lineWidth = 2;
    tangCtx.beginPath();
    tangCtx.arc(TANG_POSTER_WIDTH - 60, 150, 190, 0, Math.PI * 2);
    tangCtx.stroke();
    tangCtx.beginPath();
    tangCtx.arc(40, TANG_POSTER_HEIGHT - 160, 240, 0, Math.PI * 2);
    tangCtx.stroke();
    tangCtx.restore();

    // 顶部站点标识
    tangCtx.fillStyle = 'rgba(244, 226, 196, 0.92)';
    tangCtx.font = '600 26px "Songti SC", STSong, SimSun, serif';
    tangCtx.fillText('首 都 图 书 馆', 64, 96);
    tangCtx.font = '14px "Microsoft YaHei", sans-serif';
    tangCtx.fillStyle = 'rgba(244, 226, 196, 0.66)';
    tangCtx.fillText('CAPITAL LIBRARY · 活动分享', 64, 124);

    tangCtx.strokeStyle = 'rgba(244, 226, 196, 0.45)';
    tangCtx.lineWidth = 1;
    tangCtx.beginPath();
    tangCtx.moveTo(64, 148);
    tangCtx.lineTo(TANG_POSTER_WIDTH - 64, 148);
    tangCtx.stroke();

    // 分类小标签
    tangCtx.fillStyle = 'rgba(201, 160, 99, 0.95)';
    tangRoundRect(tangCtx, 64, 186, 128, 40, 20);
    tangCtx.fill();
    tangCtx.fillStyle = '#4a130f';
    tangCtx.font = '600 17px "Microsoft YaHei", sans-serif';
    tangCtx.textAlign = 'center';
    tangCtx.fillText(tangData.category || '活动', 64 + 64, 186 + 26);
    tangCtx.textAlign = 'left';

    // 标题（自动换行，最多 3 行）
    tangCtx.fillStyle = '#fff8ec';
    tangCtx.font = '700 44px "Songti SC", STSong, SimSun, serif';
    const tangTitleLines = tangWrapText(tangCtx, tangData.title, 64, 292, TANG_POSTER_WIDTH - 128, 62, 3);

    // 信息卡片
    const tangCardTop = 292 + tangTitleLines * 62 + 18;
    tangCtx.fillStyle = 'rgba(255, 250, 240, 0.12)';
    tangRoundRect(tangCtx, 64, tangCardTop, TANG_POSTER_WIDTH - 128, 250, 18);
    tangCtx.fill();
    tangCtx.strokeStyle = 'rgba(255, 250, 240, 0.22)';
    tangCtx.stroke();

    const tangInfoRows = [
      { label: '时间', value: tangData.time },
      { label: '地点', value: tangData.location },
      { label: '浏览', value: `${tangData.views || 0} 次` }
    ];
    tangInfoRows.forEach((tangRow, tangIndex) => {
      const tangRowY = tangCardTop + 58 + tangIndex * 64;
      tangCtx.fillStyle = 'rgba(244, 226, 196, 0.62)';
      tangCtx.font = '15px "Microsoft YaHei", sans-serif';
      tangCtx.fillText(tangRow.label, 96, tangRowY);
      tangCtx.fillStyle = '#fff8ec';
      tangCtx.font = '20px "Microsoft YaHei", sans-serif';
      const tangValue = String(tangRow.value || '').length > 22
        ? `${String(tangRow.value).slice(0, 22)}…`
        : String(tangRow.value || '');
      tangCtx.fillText(tangValue, 96, tangRowY + 28);
    });

    // 简介
    tangCtx.fillStyle = 'rgba(255, 248, 236, 0.86)';
    tangCtx.font = '18px "Microsoft YaHei", sans-serif';
    tangWrapText(tangCtx, tangData.summary, 64, tangCardTop + 302, TANG_POSTER_WIDTH - 128, 34, 3);

    // 底部信息
    tangCtx.strokeStyle = 'rgba(244, 226, 196, 0.35)';
    tangCtx.beginPath();
    tangCtx.moveTo(64, TANG_POSTER_HEIGHT - 112);
    tangCtx.lineTo(TANG_POSTER_WIDTH - 64, TANG_POSTER_HEIGHT - 112);
    tangCtx.stroke();

    tangCtx.fillStyle = 'rgba(255, 248, 236, 0.9)';
    tangCtx.font = '16px "Microsoft YaHei", sans-serif';
    tangCtx.fillText('扫码或访问网站了解详情 · 首都图书馆', 64, TANG_POSTER_HEIGHT - 72);
    tangCtx.fillStyle = 'rgba(244, 226, 196, 0.6)';
    tangCtx.font = '13px "Microsoft YaHei", sans-serif';
    tangCtx.fillText(`活动编号 No.${tangData.id} ｜ 本海报由 Canvas 本地生成`, 64, TANG_POSTER_HEIGHT - 44);

    return tangCanvas;
  }

  window.TangPoster = {
    /** 打开海报弹窗并绘制，返回 canvas 供下载 */
    open(tangData) {
      const tangModal = document.getElementById('tangPosterModal');
      const tangPreview = document.getElementById('tangPosterPreview');
      if (!tangModal || !tangPreview) return null;

      const tangCanvas = tangDrawPoster(tangData);
      tangPreview.innerHTML = '';
      tangCanvas.style.width = '100%';
      tangCanvas.style.height = 'auto';
      tangCanvas.style.display = 'block';
      tangPreview.appendChild(tangCanvas);
      tangModal.classList.add('is-open');

      return tangCanvas;
    },
    close() {
      const tangModal = document.getElementById('tangPosterModal');
      if (tangModal) tangModal.classList.remove('is-open');
    }
  };
})();
