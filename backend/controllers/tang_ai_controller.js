/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * AI 控制器：SSE 流式问答、内容摘要生成
 * 密钥与上游地址全部来自 backend/.env，前端只收到文本流
 */
const { tangOk, tangFail } = require('../utils/tang_response');
const {
  TANG_AI_MODEL, tangHasAiKey, tangRetrieveContext, tangBuildSystemPrompt, tangRequestChat, tangGenerateSummary
} = require('../services/tang_ai_service');

/** 简易频率限制：同一 IP 每分钟最多 10 次问答 */
const tangChatLimit = new Map();
const TANG_CHAT_WINDOW = 60 * 1000;
const TANG_CHAT_MAX = 10;

function tangCheckChatLimit(tangReq) {
  const tangIp = tangReq.ip || 'unknown';
  const tangNow = Date.now();
  const tangRecords = (tangChatLimit.get(tangIp) || []).filter((tangTime) => tangNow - tangTime < TANG_CHAT_WINDOW);
  if (tangRecords.length >= TANG_CHAT_MAX) {
    tangChatLimit.set(tangIp, tangRecords);
    return false;
  }
  tangRecords.push(tangNow);
  tangChatLimit.set(tangIp, tangRecords);
  return true;
}

/** 上游不可用时的兜底回答，保证前端不白屏 */
function tangBuildFallbackReply(tangErr, tangSources) {
  const tangLines = [
    'AI 馆员暂时无法连接模型服务，你可以先参考以下信息：',
    tangSources.length
      ? `站内找到 ${tangSources.length} 条相关资料：${tangSources.map((tangItem) => `《${tangItem.title}》`).join('、')}。`
      : '暂未检索到直接相关的活动或馆藏，建议到馆咨询或拨打总服务台电话 010-6735 8123。',
    tangErr.code === 'TANG_AI_NO_KEY'
      ? '（提示：管理员尚未在 backend/.env 配置 AI_API_KEY，本回答为本地兜底。）'
      : '（提示：模型服务响应异常，本回答为本地兜底。）'
  ];
  return tangLines.join('\n');
}

/** POST /api/ai/chat — SSE 流式输出 */
async function tangHandleChat(tangReq, tangRes) {
  const tangBody = tangReq.body || {};
  const tangQuestion = String(tangBody.question || '').trim();
  if (tangQuestion.length < 2 || tangQuestion.length > 500) {
    return tangFail(tangRes, 400, '问题长度需为 2~500 个字符');
  }
  if (!tangCheckChatLimit(tangReq)) {
    return tangFail(tangRes, 400, '提问太频繁了，请稍后再试');
  }

  const { tangContextText, tangSources } = await tangRetrieveContext(tangQuestion);

  const tangHistory = Array.isArray(tangBody.history)
    ? tangBody.history
      .slice(-6)
      .filter((tangItem) => ['user', 'assistant'].includes(tangItem.role) && tangItem.content)
      .map((tangItem) => ({ role: tangItem.role, content: String(tangItem.content).slice(0, 500) }))
    : [];

  const tangMessages = [
    { role: 'system', content: tangBuildSystemPrompt(tangContextText) },
    ...tangHistory,
    { role: 'user', content: tangQuestion }
  ];

  tangRes.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  tangRes.setHeader('Cache-Control', 'no-cache, no-transform');
  tangRes.setHeader('Connection', 'keep-alive');
  tangRes.setHeader('X-Accel-Buffering', 'no');
  if (typeof tangRes.flushHeaders === 'function') tangRes.flushHeaders();

  const tangWriteEvent = (tangPayload) => {
    tangRes.write(`data: ${JSON.stringify(tangPayload)}\n\n`);
  };

  try {
    if (!tangHasAiKey()) {
      const tangErr = new Error('未配置 AI_API_KEY');
      tangErr.code = 'TANG_AI_NO_KEY';
      throw tangErr;
    }

    const tangResponse = await tangRequestChat(tangMessages, true);
    const tangReader = tangResponse.body.getReader();
    const tangDecoder = new TextDecoder('utf-8');
    let tangBuffer = '';

    for (;;) {
      // eslint-disable-next-line no-await-in-loop
      const { done, value } = await tangReader.read();
      if (done) break;
      tangBuffer += tangDecoder.decode(value, { stream: true });
      const tangLines = tangBuffer.split('\n');
      tangBuffer = tangLines.pop() || '';
      tangLines.forEach((tangLine) => {
        const tangTrimmed = tangLine.trim();
        if (!tangTrimmed.startsWith('data:')) return;
        const tangPayload = tangTrimmed.slice(5).trim();
        if (!tangPayload || tangPayload === '[DONE]') return;
        try {
          const tangJson = JSON.parse(tangPayload);
          const tangDelta = tangJson.choices?.[0]?.delta?.content || '';
          if (tangDelta) tangWriteEvent({ delta: tangDelta });
        } catch (tangParseErr) {
          // 上游偶发非 JSON 行，忽略即可
        }
      });
    }

    tangWriteEvent({ done: true, model: TANG_AI_MODEL, sources: tangSources });
  } catch (tangErr) {
    console.error('[tang] AI 问答失败：', tangErr.code || '', tangErr.message);
    tangWriteEvent({ delta: tangBuildFallbackReply(tangErr, tangSources) });
    tangWriteEvent({ done: true, model: TANG_AI_MODEL, sources: tangSources, fallback: true });
  }

  tangRes.write('data: [DONE]\n\n');
  tangRes.end();
}

/** POST /api/admin/ai/summary — 生成摘要与标签 */
async function tangHandleSummary(tangReq, tangRes) {
  const tangBody = tangReq.body || {};
  const tangTitle = String(tangBody.title || '').trim();
  const tangContent = String(tangBody.content || '').trim();
  if (!tangTitle || tangContent.length < 10) {
    return tangFail(tangRes, 400, '请先填写标题与至少 10 个字符的正文');
  }
  if (!tangHasAiKey()) {
    return tangFail(tangRes, 400, '未配置 AI_API_KEY，无法生成摘要');
  }

  try {
    const tangResult = await tangGenerateSummary(tangTitle, tangContent);
    return tangOk(tangRes, tangResult, '摘要生成成功');
  } catch (tangErr) {
    console.error('[tang] 摘要生成失败：', tangErr.message);
    return tangFail(tangRes, 500, 'AI 服务暂不可用，请稍后重试');
  }
}

module.exports = { tangHandleChat, tangHandleSummary };
