<!--
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 首都图书馆（模仿）

- **学号**：24001010303
- **姓名**：唐翊斌
- **项目名称**：首都图书馆
- **项目类别**：模仿（参照首都图书馆官网的信息架构与视觉风格实现）

## 技术栈

| 分层 | 技术 |
| --- | --- |
| 前端 | 原生 HTML、CSS、JavaScript（无任何第三方库、框架、CDN） |
| 后端 | Node.js + Express（RESTful + MVC，接口前缀 `/api`，端口 `9303`） |
| 数据库 | MySQL |

## 目录结构

```
.
├── AGENTS.md                 # 项目开发规则
├── readme.md                 # 项目说明
├── tangyibin_prompt.md       # 开发提示词记录
├── frontend/                 # 前端（原生三件套）
│   ├── index.html            # 首页：项目信息 + 页面导航（含 canvas 背景动画）
│   ├── css/tang_main.css
│   ├── js/tang_bg.js         # canvas 背景动画
│   ├── js/tang_main.js       # 首页逻辑与接口调用
│   ├── fonts/                # iconfont 图标文件（如有）
│   └── images/
└── backend/                  # 后端（Node.js + Express）
    ├── server.js             # 启动入口，端口 9303
    ├── app.js                # Express 装配：跨域、静态托管、路由
    ├── config/tang_db.js     # MySQL 连接池（凭据来自 .env）
    ├── routes/tang_api_route.js
    ├── controllers/tang_site_controller.js
    ├── models/tang_site_model.js
    ├── tang_interface.md     # 接口记录
    ├── tang_database.md      # 数据库 SQL 记录
    └── .env                  # 数据库凭据（已加入 .gitignore，不提交）
```

## 本地运行

1. 安装后端依赖（在 `backend/` 目录下）：

```bash
cnpm i            # 失败时改用 npm i
```

2. 在 `backend/.env` 中配置数据库连接：

```
DB_USER=你的用户名
DB_PASSWORD=你的密码
DB_HOST=localhost
DB_NAME=tang_capital_library
```

3. 启动后端（同时会托管前端静态页面）：

```bash
node server.js
```

4. 浏览器访问：<http://localhost:9303/> 或 <http://localhost:9303/index.html>

## 数据库重建

按 `backend/tang_database.md` 中记录的 SQL 顺序执行，即可在新机器上完整重建数据库。

## 约定摘要

- 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 为成功
- CSS 类名、JS 变量/函数名、数据库表名及字段均以 `tang_` 开头
- 服务器返回的数据与错误统一输出到浏览器控制台
