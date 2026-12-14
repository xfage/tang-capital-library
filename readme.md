<!--
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
-->

# 首都图书馆（模仿）

- **学号**：24001010303
- **姓名**：唐翊斌
- **项目名称**：首都图书馆（模仿）
- **项目类别**：还原（参照首都图书馆官网的信息架构与视觉风格实现的课程项目，非官方站点）
- **发布地址**：<https://github.com/xfage/tang-capital-library>
- **在线预览**：<https://xfage.github.io/tang-capital-library/frontend/index.html>（仅托管静态页面，依赖接口的数据需本地启动后端）

## 项目简介

面向 PC 端的公共图书馆网站，覆盖读者从“发现活动 → 查看详情 → 收藏/评论 → 个人中心”的完整流程，并提供后台内容管理与数据看板。主要能力：

- 前台 11 页：首页、首页（模仿）、活动列表、活动详情、馆藏列表、馆藏详情、全站搜索、登录、注册、个人中心、服务指南
- 后台 9 页：仪表盘、活动/馆藏/分类管理、用户管理、评论审核、操作日志
- 数据真实入库：MySQL 7 张表，库内含 13 场活动、14 本馆藏、11 个分类、8 个账号，前台数据全部来自接口
- 鉴权：JWT + bcrypt + 本地 SVG 图形验证码，RBAC 三种角色（admin / editor / user）
- AI：后端代理 SiliconFlow（`deepseek-ai/DeepSeek-V4-Flash`），SSE 流式输出 + 站内 RAG 检索 + 后台内容摘要
- 图表：后台仪表盘 3 张 ECharts（活动分类柱状图、馆藏分类饼图、近 7 天新增折线图），数据来自统计接口
- 扩展：RBAC 动态菜单、SSE+RAG、Canvas 分享海报、IntersectionObserver 滚动动效
- 静态资源：23 个本地 iconfont 图标、轮播/活动/馆藏/模仿页图片全部下载到本地，全站零 CDN、零框架

## 技术栈

| 分层 | 技术 |
| --- | --- |
| 前端 | 原生 HTML5 / CSS3 / ES6+（无 Vue、React、jQuery、Bootstrap、无 CDN） |
| 图标 | 本地 iconfont 字体（`frontend/fonts/tang_iconfont.*` + `tang_icons.css`，23 个图标类） |
| 图表 | ECharts 5.5.1（本地 `frontend/js/vendor/echarts.min.js`） |
| 后端 | Node.js + Express 5（RESTful + MVC，接口前缀 `/api`，端口 `9303`） |
| 数据库 | MySQL 8（mysql2 连接池，utf8mb4） |
| 鉴权 | jsonwebtoken + bcryptjs + 本地 SVG 验证码 |
| 大模型 | SiliconFlow Chat Completions，SSE 流式代理 |

## 目录结构

```
.
├── AGENTS.md                            # 项目开发规则（命名、目录、代码风格）
├── readme.md                            # 项目说明
├── 24001010303-tangyibin-prompt.md      # 开发提示词记录（25 条）
├── 24001010303-tangyibin-interface.md   # 接口文档（40 个接口，含请求与响应示例）
├── 24001010303-tangyibin-database.md    # 数据库文档（可据此重建）
├── 24001010303-tangyibin.sql            # 数据库导出（建库建表与测试数据）
├── 24001010303-tangyibin.docx / .pdf    # 项目报告（Word / PDF）
├── index.html                           # GitHub Pages 入口，跳转到首页
├── start_backend.bat                    # 一键启动后端（安装依赖 + 启动服务）
├── docs/
│   ├── video_script.md                  # 演示视频讲解脚本
│   ├── reference/mimic/                 # 官网首页参考截图与来源说明
│   └── report_shots/                    # 报告用截图
├── frontend/                            # 前端静态页面（由 Express 托管）
│   ├── index.html                       # 首页：轮播、快捷服务、活动/馆藏推荐、数据统计、AI 入口
│   ├── home_mimic.html                  # 首页（模仿）：官网首页像素级静态还原对照页（导航最后一项）
│   ├── activities.html                  # 活动列表（分类 tab / 搜索 / 分页）
│   ├── activity_detail.html             # 活动详情（URL 传参 / 收藏 / 评论 / Canvas 海报）
│   ├── books.html                       # 馆藏列表
│   ├── book_detail.html                 # 馆藏详情
│   ├── search.html                      # 全站搜索（关键词高亮 / 类型过滤）
│   ├── login.html                       # 登录（图形验证码）
│   ├── register.html                    # 注册（正则校验）
│   ├── profile.html                     # 个人中心（资料 / 收藏）
│   ├── about.html                       # 服务指南
│   ├── css/tang_main.css                # 设计系统与公共样式
│   ├── css/tang_icons.css               # 本地 iconfont 图标（23 个）
│   ├── css/tang_admin.css               # 后台样式
│   ├── css/tang_mimic.css               # 首页（模仿）专用样式（作用域隔离）
│   ├── js/                              # 公共脚本、页面脚本、Canvas 海报、粒子动画
│   ├── js/vendor/echarts.min.js         # 本地 ECharts 5.5.1
│   ├── images/                          # banners / activities / books / mimic
│   ├── fonts/                           # 本地 iconfont 字体（woff2 / woff / ttf）
│   └── admin/                           # 后台 9 页与后台脚本
└── backend/                             # 后端
    ├── server.js                        # 启动入口（端口 9303）
    ├── app.js                           # Express 装配：跨域、静态托管、路由
    ├── config/tang_db.js                # MySQL 连接池
    ├── middlewares/tang_auth.js         # JWT 与 RBAC 中间件
    ├── models/                          # 内容 / 用户 / 互动 / 统计模型
    ├── controllers/                     # 认证 / 内容 / 用户 / 后台 / AI 控制器
    ├── services/tang_ai_service.js      # 大模型代理、RAG 检索、摘要
    ├── routes/                          # 前台与后台路由
    ├── sql/tang_init.sql                # 建库建表与测试数据（与根目录导出 SQL 一致）
    ├── tools/tang_init_db.js            # 一键初始化数据库
    ├── .env.example                     # 环境变量示例（不含真实密钥）
    └── .env                             # 本地密钥与数据库凭据（已忽略，不提交）
```

## 本地运行

1. 安装依赖（在 `backend/` 目录）：

```bash
npm install
```

也可以在项目根目录直接双击 `start_backend.bat`，脚本会自动检查 `node_modules`、缺依赖时安装，然后启动服务。

2. 复制环境变量示例并填写：

```bash
copy .env.example .env
```

```ini
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_HOST=localhost
DB_NAME=tang_capital_library
JWT_SECRET=自定义随机字符串
AI_API_KEY=你的 SiliconFlow 密钥
AI_BASE_URL=https://api.siliconflow.cn/v1
AI_MODEL=deepseek-ai/DeepSeek-V4-Flash
```

3. 初始化数据库（会重建 7 张表并写入测试数据）：

```bash
node tools/tang_init_db.js
```

4. 启动服务（同时托管前端静态页面）：

```bash
node server.js
```

5. 访问 <http://localhost:9303/>；后台入口 <http://localhost:9303/admin/index.html>

## 演示账号

| 角色 | 用户名 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 | `admin` | `123456` | 全部后台功能（含用户管理、操作日志） |
| 内容编辑 | `editor` | `123456` | 活动/馆藏/分类/评论，无用户与日志入口 |
| 普通读者 | `reader` | `123456` | 前台收藏、评论、个人中心 |

> 登录页需要输入图形验证码；验证码由后端生成 SVG，点击可刷新。

## 数据规模

| 数据表 | 说明 | 条数 |
| --- | --- | --- |
| `tang_activity` | 活动（讲座、展览、少儿、阅读推广、公益培训、艺术演出） | 13 |
| `tang_book` | 馆藏（文学、历史、科技、少儿、艺术等分类） | 14 |
| `tang_category` | 内容分类（活动 6 + 馆藏 5） | 11 |
| `tang_user` | 账号（admin / editor / user 三种角色） | 8 |
| `tang_comment` | 读者评论（含待审核状态） | 见初始化 SQL |
| `tang_favorite` | 收藏关系 | 见初始化 SQL |
| `tang_log` | 后台操作日志 | 运行后台操作后自动写入 |

## 数据库重建

- 推荐：`node backend/tools/tang_init_db.js`（读取 `backend/sql/tang_init.sql` 自动执行）
- 手动：按 `24001010303-tangyibin-database.md` 中的 SQL 顺序在 MySQL 客户端执行，即可完整重建；也可直接导入 `24001010303-tangyibin.sql`

## 接口与约定

- 接口文档：`24001010303-tangyibin-interface.md`（40 个接口，含请求参数与响应示例）
- 统一响应：`{ "code": 0, "msg": "ok", "data": ... }`，`code = 0` 成功；400 / 401 / 403 / 404 / 500 语义化错误
- 命名：数据库表名、CSS 类名、JS 变量与函数以 `tang_` 开头；字段使用有意义英文小写下划线
- 安全：密码 bcrypt 加密；API Key 仅存 `backend/.env`，前端与仓库不出现；`.env`、`node_modules/` 已被 `.gitignore` 排除
- 前端脚本会把接口数据输出到控制台（登录接口因含 token 跳过），便于调试

## 项目亮点（对应扩展评分）

1. **RBAC 角色权限 + 动态菜单**：`admin` / `editor` / `user` 三种角色，后端中间件校验、前端按角色渲染后台侧边栏，越权接口返回 403。
2. **SSE 流式问答 + 站内 RAG**：后端检索活动与馆藏资料拼接提示词，前端逐字渲染并展示引用来源；接口异常时返回兜底话术。
3. **Canvas 分享海报**：活动详情页本地绘制海报并 `toDataURL` 下载 PNG，不依赖 html2canvas 等第三方库。
4. **IntersectionObserver 滚动动效**：卡片渐显、统计数字滚动、导航吸顶与返回顶部，均带 reduced-motion 适配。
5. **本地 iconfont 图标体系**：23 个图标类与页面解耦，配色随 `currentColor` 变化，替换图标只需改一处 CSS。
6. **数据看板**：仪表盘 3 张 ECharts 图表 + 2 组 Top5 榜单，全部由 `/api/admin/stats/overview` 驱动。

## 提交物与文档

| 提交物 | 位置 |
| --- | --- |
| 项目报告（Word / PDF） | `24001010303-tangyibin.docx` / `24001010303-tangyibin.pdf` |
| 提示词记录 | `24001010303-tangyibin-prompt.md`（25 条） |
| 接口文档 | `24001010303-tangyibin-interface.md`（40 个接口） |
| 数据库文档 | `24001010303-tangyibin-database.md` |
| 数据库导出 | `24001010303-tangyibin.sql` |
| 演示视频脚本 | `docs/video_script.md` |
| 官方首页参考截图 | `docs/reference/mimic/screenshots/` |

## 已知说明

- 项目为课程模仿作业，文案与数据为演示用途；官网参考截图放于 `docs/reference/mimic/`，不作为站点内容。
- 导航最后一项「首页（模仿）」为**纯静态像素还原对照页**：完整复刻官网首页版式与素材，不接后端接口；页面右下角「← 返回本站」可回到本项目首页。参考截图与来源见 `docs/reference/mimic/source.md`。
- 后台的“AI 生成摘要”依赖 `AI_API_KEY` 与网络；额度不足时接口返回可读错误提示，不影响其他功能。
- GitHub Pages 只托管静态页面：首页外链数据使用内置示例数据展示，登录、后台、AI 等功能需本地启动后端与数据库。
