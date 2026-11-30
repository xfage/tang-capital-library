/*
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 站点信息模型（Model）
 * 提供项目基础信息，后续可替换为数据库查询
 */
function tangGetSiteInfo() {
  return {
    tangProjectName: '首都图书馆',
    tangProjectCategory: '模仿',
    tangDescription: '以首都图书馆官网为参照进行模仿实现的全栈项目',
    tangAuthor: '唐翊斌',
    tangStudentNo: '24001010303'
  };
}

module.exports = { tangGetSiteInfo };
