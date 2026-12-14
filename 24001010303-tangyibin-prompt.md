<!--
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 开发提示词记录（24001010303-tangyibin-prompt.md）

> 记录格式：时间 | 提示词全文 | 大模型名称（一律追加，不覆盖历史记录）

---

## 记录 01

- **时间**：2026-11-30
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 9303，
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库： MySQL （用户名root、密码：12345678）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 tang_ 开头
- 每个文件头部包含注释块：
  姓名：【唐翊斌】 | 学号：【24001010303】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- 24001010303-tangyibin-prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- 24001010303-tangyibin-interface.md（项目根目录）：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- 24001010303-tangyibin-database.md（项目根目录）：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败
## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外
```

---

## 记录 02

- **时间**：2026-11-30
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
（二） 初始化项目。
提示词参考：
请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名(唐翊斌)、学号(24001010303)、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号(24001010303)、姓名(唐翊斌)。
```

---

## 记录 03

- **时间**：2026-11-30
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
创建运行后台的bat文件，在根目录下。
```

---

## 记录 04

- **时间**：2026-11-30
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
创建database.html页面，输入用户名，密码，链接数据库，成功和错误都有提示。
```

---

## 记录 05

- **时间**：2026-11-30
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
bat文件打开网页
```

---

## 记录 06

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
/spec d:/html/高级网页设计I 三级项目实验指导书.docx d:/html/扩展方案.txt
完成项目的规划，生成规划文档，暂不实际开发项目，我的项目名称是首都图书馆的模仿与制作，
根据评分标准规划项目开发文档，我的git仓库地址是 https://github.com/xfage/tang-capital-library
（同时提供 SiliconFlow 接口地址与模型名 deepseek-ai/DeepSeek-V4-Flash）
```

**产出与修改**：解析指导书 20 个评分项与扩展方案，确定 PC 端 + 路径 A（Express + MySQL）、前台 10 页 / 后台 9 页、7 张表、40 个接口、3 项扩展（RBAC、SSE+RAG、Canvas 海报+滚动动效），输出 `spec.md`、`tasks.md`、`checklist.md`。

---

## 记录 07

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
上传到git 你需要ssh吗
```

**产出与修改**：检测到 HTTPS 证书校验失败、SSH 22 端口不可用，改用 `ssh.github.com:443`，在 `~/.ssh/config` 增加 `Host github.com` 映射，远程设为 `git@github.com:xfage/tang-capital-library.git`，分支改名 `main` 并完成首次推送；`.gitignore` 补充忽略 `.trae-html-share-packages/`。

---

## 记录 08

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
根据之前的计划完成项目
```

**产出与修改**：按 `tasks.md` 实施。先建库：编写 `backend/sql/tang_init.sql` 与 `backend/tools/tang_init_db.js`，创建 7 张表并写入 11+10+12+8+8+8+8 条测试数据；后端补齐统一响应、JWT 鉴权与 RBAC 中间件、内容/用户/收藏/评论/后台 CRUD/统计/日志控制器与模型，全部接口实测通过。

---

## 记录 09

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
建立前端设计系统、公共脚本、本地图标与图片素材，并完成首页、活动列表、活动详情、馆藏列表、馆藏详情。
```

**产出与修改**：编写 `css/tang_main.css` 设计系统、`css/tang_icons.css`（本地 SVG 蒙版图标）、`js/tang_common.js`（页头页脚组件、fetch 封装、提示、分页、AI 抽屉、滚动渐显）、本地 SVG 素材与 ECharts；完成 `index.html`、`activities.html`、`activity_detail.html`、`books.html`、`book_detail.html` 及脚本，新增 Canvas 海报 `js/tang_poster.js` 与首页粒子动画 `js/tang_bg.js`。

---

## 记录 10

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
实现登录页、注册页、个人中心：验证码登录、JWT 保持、资料修改、收藏列表与取消收藏。
```

**产出与修改**：新增 `login.html`、`register.html`、`profile.html` 与 `js/tang_auth.js`、`js/tang_profile.js`；登录页接入 `GET /api/auth/captcha` 图形验证码与 redirect 回跳，注册页按后端规则做正则校验，个人中心支持资料修改与收藏分页管理。

---

## 记录 11

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
实现全站搜索结果页与服务指南页，支持关键词高亮、类型过滤与空态引导。
```

**产出与修改**：新增 `search.html` + `js/tang_search.js`（all/activity/book 切换、URL 同步、关键词高亮、热门词）、`about.html`（开放时间、办证、借阅、交通、楼层导览、常见问题）。

---

## 记录 12

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
实现后台管理端 9 个页面：仪表盘、活动/馆藏/分类管理、用户管理、评论审核、操作日志。
```

**产出与修改**：新增 `css/tang_admin.css`、`admin/js/tang_admin_common.js`（登录校验 + 角色动态菜单）与 9 个后台页面及脚本；仪表盘 3 个 ECharts 图表全部来自 `/api/admin/stats/overview`，三个实体支持搜索、分页、增删改，用户与日志仅 admin 可见。

---

## 记录 13

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
接入大模型：后端代理 SiliconFlow，实现 SSE 流式问答、站内 RAG 检索与后台内容摘要生成，密钥不得出现在前端。
```

**产出与修改**：新增 `services/tang_ai_service.js`（关键词 2-gram 检索活动/馆藏 Top3、system 提示词拼接、超时与兜底）与 `controllers/tang_ai_controller.js`（SSE 逐字输出、IP 频率限制、`/api/admin/ai/summary`）；实测流式回答可引用馆内讲座数据，摘要接口返回 JSON 摘要与标签。

---

## 记录 14

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
联调测试、规范自查、修复问题：检查各页面控制台错误、相关推荐为空、动画在无头浏览器不可见等问题。
```

**产出与修改**：用无头 Chrome + CDP 逐页采集控制台，19 个页面均为 0 错误；详情接口增加同类不足时的跨分类推荐兜底；滚动渐显与数字滚动增加兜底与 `prefers-reduced-motion` 适配；清理调试页 `database.html` 与旧脚本，修正列表排序文案。

---

## 记录 15

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
补齐接口文档、数据库文档与 README，更新 AGENTS 命名约定，提交并推送到 GitHub。
```

**产出与修改**：重写 `backend/tang_interface.md`（40 个接口的请求参数与响应示例）与 `backend/tang_database.md`（7 张表说明 + 可重建 SQL）；更新 `readme.md`、`AGENTS.md`（表名/类名/变量 `tang_` 前缀，字段使用有意义英文）；提交前核对无密钥、无 `node_modules`。

---

## 记录 16

- **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
需要一个页完全仿照原本的页面，我想仿照的是首页，不要替换现在的，放在tab栏里最后一个，
名字是首页（模仿），你是想要截图还是该页的代码，或者两者都要你可以还原的更像。
（随后提供 1920 宽整页截图 4 张、官网首页「另存为」的 1.html 与 1_files 资源目录）
```

**产出与修改**：新增 `frontend/home_mimic.html`、`css/tang_mimic.css`、`js/tang_mimic.js` 与 `images/mimic/`（43 个本地素材，约 2.3MB），完整还原官网页头/检索区/公告双栏/卡片轮播/电子书与期刊推荐/数字资源公告/数据库 logo/精彩活动/服务指南/页脚；在 `TANG_NAV_ITEMS` 末尾加入「首页（模仿）」，全站导航可见且不换行；参考截图归档到 `docs/reference/mimic/` 并附 `source.md`；控制台 0 错误、页面零外链。

---

## 记录 17

- **时间**：2026-12-07
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
d:/html/高级网页设计I 三级项目报告2026.doc 根据项目内容填写项目报告，
使用已有格式，不确定的地方标红，截图自己截。
```

**产出与修改**：将 .doc 模板转换为 docx，填写封面学号姓名、14 项项目信息（选题来源、开发起止时间等不确定项标红），补写“一、项目需求和实现”与“三、AI 使用说明与项目总结”正文；用无头 Chrome 截取首页、列表、详情、个人中心、登录、AI 对话、后台仪表盘、数据库、接口响应、Git 记录与 GitHub 仓库等页面，生成 15 页报告并导出 PDF 预览。同时修复 AI 流式首字延迟：请求体增加 `enable_thinking: false`，首字返回从超时降到 1 秒内。

---


## 记录 18

- **时间**：2026-12-12
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

\帮我在git上发布网址，让我可以打开
我发布上去后，点击进去的是readme文档，不应该是首页吗
能不能显示首页
显示这个 首都图书馆 · 首页
https://xfage.github.io/tang-capital-library/frontend/index.html 把网址放进项目报告里
\
**产出与修改**：GitHub Pages 由 main 分支根目录托管，新增根 index.html 入口页并改为跳转 rontend/index.html（此前无 index.html 时 Jekyll 会把 readme 渲染为首页）；	ang_home.js 增加静态托管兜底数据，纯静态环境首页活动/馆藏正常显示；报告信息表「发布地址」补充在线预览链接，2.2.6 增加在线访问地址段落，同步中文名副本并重新导出 PDF。

---


## 记录 19

- **时间**：2026-12-13
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

\C:\Users\xfage\Desktop\font_5244697_1xqtjsndu3o这是我上网找到的图标替换原有的
\
**产出与修改**：将 iconfont 项目「唐翊斌2026」（id 5244697）的 iconfont.woff2/.woff/.ttf 复制到 rontend/fonts/ 并重命名为 	ang_iconfont.*；重写 rontend/css/tang_icons.css，用 @font-face + ::before 字形码替换原来的 SVG 蒙版方案，23 个图标类名保持不变（HTML/JS 无需改动），仍为全本地字体、零 CDN。

---


## 记录 20

- **时间**：2026-12-13
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
我认为像这种需要用到图片的地方，应该换成对应书籍和与活动相关的图片才对，而不是自己生成图片，
你应该上网上找对应的资源，下载到本地并使用
```

**产出与修改**：从公开图片搜索与图书电商检索与书名、活动主题对应的图片，人工比对后裁切为 300×400（书封 3:4）与 800×500（活动 16:10），保存到 `frontend/images/books/`（12 张）与 `frontend/images/activities/`（10 张）；同步更新 `backend/sql/tang_init.sql`、本机数据库的 `tang_activity.cover` 与 `tang_book.cover`、首页静态兜底数据 `tang_home.js`；`.tang-book-card-cover img` 改为 `object-fit: contain` + 白底，避免竖版书封被裁掉书名。


## 记录 21

- **时间**：2026-12-13
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
将首页这三张图片也在网上找到对应的图片下载使用
```

**产出与修改**：首页轮播三张横幅由自绘 SVG 换成网上下载的实景图（故宫与北京中轴线全景、线装古籍书页、亲子共读），统一裁切为 1600×760 存入 `frontend/images/banners/`；`index.html` 三处 `img` 改指向新图并更新 `alt`；`.tang-carousel-item::after` 增加左侧暗色渐变遮罩，保证白色标题在实景照片上清晰可读。


## 记录 22

- **时间**：2026-12-13
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
更新项目报告
```

**产出与修改**：重新截取首页、活动列表、活动详情、个人中心、登录页、后台仪表盘 6 张实现图（含新实景横幅、真实活动/馆藏图片与 iconfont 图标），重新渲染 `git_log.png`（含最新 15 条提交）；替换报告 2.1.1–2.2.6 中对应 7 张图片并保持原图片宽度，同步中文名副本并重新导出 `docs/report_preview.pdf`（仍 17 页）。


## 记录 23

- **时间**：2026-12-13
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
做第三项改名为：24001010303-tangyibin-（后续）
```

**产出与修改**：按「学号-姓名-」规范重命名并整理提交文档：`24001010303-tangyibin-prompt.md`、`24001010303-tangyibin-interface.md`、`24001010303-tangyibin-database.md` 移至项目根目录，新增数据库导出 `24001010303-tangyibin.sql` 与报告副本 `24001010303-tangyibin.docx/.pdf`；同步更新 README、AGENTS.md 中的文件引用，重新生成目录结构截图与提示词记录截图，并替换报告中对应图片与说明文字。


## 记录 24

- **时间**：2026-12-13
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
新增2本书，3个活动，对应的图片上网找，下载放到本地
```

**产出与修改**：新增馆藏《四世同堂》《穆斯林的葬礼》（id 13、14）与活动「老舍与北京城：《四世同堂》共读沙龙」「京城旧影：百年北京老照片特展」「古籍修复技艺体验工作坊」（id 11–13）；5 张配图从图片搜索结果中筛选无水印原图，裁切后保存到 `frontend/images/books/`、`frontend/images/activities/`；同步更新 `backend/sql/tang_init.sql`、根目录 `24001010303-tangyibin.sql` 与 `24001010303-tangyibin-database.md`。


## 记录 25

- **时间**：2026-12-14
- **大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
更新readme文件
```

**产出与修改**：重写 `readme.md`：前台页面数更正为 11 页，补充 iconfont 图标与本地字体说明、3 张 ECharts 图表、库内数据规模表（活动 13 / 馆藏 14 / 分类 11 / 账号 8），新增「提交物与文档」清单（报告、提示词、接口、数据库、SQL、视频脚本、参考截图），本地运行补充 `start_backend.bat` 与 GitHub Pages 说明。
