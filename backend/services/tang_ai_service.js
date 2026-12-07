/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * AI 服务（Service）
 * - 通过后端代理调用 SiliconFlow Chat Completions，密钥只存在 backend/.env
 * - 站内 RAG：从馆藏/活动中检索与问题最相关的资料，拼接进 system 提示词
 * - 支持 SSE 流式输出与内容摘要生成
 */
const path = require('path');
const { tangPool } = require('../config/tang_db');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const TANG_AI_BASE_URL = (process.env.AI_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/$/, '');
const TANG_AI_MODEL = process.env.AI_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
const TANG_AI_KEY = process.env.AI_API_KEY || '';

function tangHasAiKey() {
  return Boolean(TANG_AI_KEY && TANG_AI_KEY.startsWith('sk-'));
}

/** 将问题切成 2-gram / 英文单词，用于轻量检索 */
function tangTokenize(tangText) {
  const tangTokens = new Set();
  const tangClean = String(tangText || '')
    .replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, ' ')
    .trim();

  tangClean.split(/\s+/).forEach((tangSegment) => {
    if (!tangSegment) return;
    if (/^[A-Za-z0-9]+$/.test(tangSegment)) {
      if (tangSegment.length >= 2) tangTokens.add(tangSegment.toLowerCase());
      return;
    }
    for (let tangIndex = 0; tangIndex < tangSegment.length - 1; tangIndex += 1) {
      tangTokens.add(tangSegment.slice(tangIndex, tangIndex + 2));
    }
  });
  return [...tangTokens];
}

function tangScoreText(tangTokens, tangText) {
  const tangTarget = String(tangText || '');
  return tangTokens.reduce((tangSum, tangToken) => (tangTarget.includes(tangToken) ? tangSum + 1 : tangSum), 0);
}

/** 检索站内资料（轻量 RAG） */
async function tangRetrieveContext(tangQuestion) {
  const tangTokens = tangTokenize(tangQuestion);
  if (!tangTokens.length) return { tangContextText: '', tangSources: [] };

  const [tangActivities] = await tangPool.query(
    `SELECT id, title, summary, content, start_time, location
     FROM tang_activity WHERE status = 1 ORDER BY start_time DESC LIMIT 40`
  );
  const [tangBooks] = await tangPool.query(
    `SELECT id, title, author, summary, content, location, available
     FROM tang_book WHERE status = 1 ORDER BY views DESC LIMIT 40`
  );

  const tangActivityHits = tangActivities
    .map((tangRow) => ({
      tangType: 'activity',
      tangRow,
      tangScore: tangScoreText(tangTokens, `${tangRow.title}${tangRow.summary}${tangRow.content}${tangRow.location}`)
    }))
    .filter((tangItem) => tangItem.tangScore > 0)
    .sort((tangA, tangB) => tangB.tangScore - tangA.tangScore)
    .slice(0, 3);

  const tangBookHits = tangBooks
    .map((tangRow) => ({
      tangType: 'book',
      tangRow,
      tangScore: tangScoreText(tangTokens, `${tangRow.title}${tangRow.author}${tangRow.summary}${tangRow.content}`)
    }))
    .filter((tangItem) => tangItem.tangScore > 0)
    .sort((tangA, tangB) => tangB.tangScore - tangA.tangScore)
    .slice(0, 3);

  const tangSources = [
    ...tangActivityHits.map((tangItem) => ({
      type: 'activity',
      id: tangItem.tangRow.id,
      title: tangItem.tangRow.title
    })),
    ...tangBookHits.map((tangItem) => ({
      type: 'book',
      id: tangItem.tangRow.id,
      title: tangItem.tangRow.title
    }))
  ];

  const tangLines = [
    ...tangActivityHits.map(({ tangRow }) => (
      `【活动】${tangRow.title}｜时间：${String(tangRow.start_time).slice(0, 16)}｜地点：${tangRow.location}｜简介：${tangRow.summary}`
    )),
    ...tangBookHits.map(({ tangRow }) => (
      `【馆藏】${tangRow.title}｜作者：${tangRow.author}｜馆藏位置：${tangRow.location}｜${tangRow.available ? '可借' : '已借出'}｜简介：${tangRow.summary}`
    ))
  ];

  return { tangContextText: tangLines.join('\n'), tangSources };
}

/** 组装 system 提示词 */
function tangBuildSystemPrompt(tangContextText) {
  const tangBase = '你是首都图书馆的 AI 馆员“小图”，用简洁、友好的中文回答读者问题。回答控制在 200 字以内，可分点说明。';
  if (!tangContextText) {
    return `${tangBase}\n当前没有检索到与本问题直接相关的馆藏或活动资料。请基于公共图书馆常识回答，并提醒读者以馆内公告为准，建议到馆或电话咨询。`;
  }
  return `${tangBase}\n以下是首都图书馆站内检索到的相关资料，回答时必须优先使用这些资料，不要编造资料中不存在的活动时间、地点或馆藏位置：\n${tangContextText}`;
}

/** 调用上游对话接口（支持流式） */
async function tangRequestChat(tangMessages, tangStream) {
  if (!tangHasAiKey()) {
    const tangErr = new Error('未配置 AI_API_KEY');
    tangErr.code = 'TANG_AI_NO_KEY';
    throw tangErr;
  }

  const tangResponse = await fetch(`${TANG_AI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TANG_AI_KEY}`
    },
    body: JSON.stringify({
      model: TANG_AI_MODEL,
      messages: tangMessages,
      stream: Boolean(tangStream),
      temperature: 0.6,
      max_tokens: 800,
      // 关闭深度推理，避免首字延迟过长（馆内问答以资料检索为主）
      enable_thinking: false
    }),
    signal: AbortSignal.timeout(60000)
  });

  if (!tangResponse.ok) {
    const tangText = await tangResponse.text();
    const tangErr = new Error(`上游接口返回 ${tangResponse.status}`);
    tangErr.code = 'TANG_AI_UPSTREAM';
    tangErr.detail = tangText.slice(0, 300);
    throw tangErr;
  }
  return tangResponse;
}

/** 非流式摘要：返回 { summary, tags } */
async function tangGenerateSummary(tangTitle, tangContent) {
  const tangResponse = await tangRequestChat([
    {
      role: 'system',
      content: '你是图书馆内容编辑助手。请阅读标题与正文，输出 JSON：{"summary":"不超过80字的内容摘要","tags":["标签1","标签2","标签3"]}。只输出 JSON，不要输出解释。'
    },
    {
      role: 'user',
      content: `标题：${tangTitle}\n正文：${String(tangContent).slice(0, 1500)}`
    }
  ], false);

  const tangJson = await tangResponse.json();
  const tangText = tangJson.choices?.[0]?.message?.content || '';
  const tangMatched = tangText.match(/\{[\s\S]*\}/);
  if (!tangMatched) {
    return { summary: tangText.slice(0, 80), tags: [] };
  }
  try {
    const tangParsed = JSON.parse(tangMatched[0]);
    const tangTags = Array.isArray(tangParsed.tags)
      ? tangParsed.tags.slice(0, 5).map((tangTag) => String(tangTag).slice(0, 12))
      : [];
    return { summary: String(tangParsed.summary || '').slice(0, 120), tags: tangTags };
  } catch (tangErr) {
    return { summary: tangText.slice(0, 80), tags: [] };
  }
}

module.exports = {
  TANG_AI_MODEL,
  tangHasAiKey,
  tangRetrieveContext,
  tangBuildSystemPrompt,
  tangRequestChat,
  tangGenerateSummary
};
