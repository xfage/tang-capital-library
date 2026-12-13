<!--
姓名：【唐翊斌】 | 学号：【24001010303】 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-->

# 接口文档（24001010303-tangyibin-interface.md）

- 服务地址：`http://localhost:9303`
- 接口前缀：`/api`
- 数据格式：`application/json; charset=utf-8`
- 鉴权方式：登录后返回 JWT，请求头携带 `Authorization: Bearer <token>`
- 统一响应：`{ "code": 0, "msg": "ok", "data": ... }`，`code = 0` 成功；`400` 参数错误、`401` 未登录、`403` 越权、`404` 资源不存在、`500` 服务异常
- 列表统一结构：`{ "total": 10, "page": 1, "size": 10, "list": [] }`
- 最后更新时间：2026-12-03

---

## 一、基础接口

### 1. GET /api/site/info
请求参数：无
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "tangName": "首都图书馆（模仿）", "tangApiPrefix": "/api", "tangPort": 9303 } }
```

### 2. GET /api/health
请求参数：无
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "tangStatus": "ok", "tangTime": "2026-12-03T10:00:00.000Z" } }
```

---

## 二、认证

### 3. GET /api/auth/captcha
请求参数：无
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "captchaId": "3f2a…", "svg": "<svg xmlns=…>…</svg>" } }
```

### 4. POST /api/auth/register
请求体：
```json
{ "username": "reader2026", "password": "abc123", "nickname": "小读者", "email": "reader@example.com", "phone": "13800001234" }
```
校验：用户名 `^[A-Za-z][A-Za-z0-9_]{3,19}$`；密码 6~20 位且含字母与数字；邮箱、手机号选填但格式校验；用户名唯一。
响应示例：
```json
{ "code": 0, "msg": "注册成功，请登录", "data": { "user": { "id": 9, "username": "reader2026", "nickname": "小读者", "role": "user", "status": 1 } } }
```

### 5. POST /api/auth/login
请求体：
```json
{ "username": "admin", "password": "123456", "captchaId": "3f2a…", "captchaCode": "A7K2" }
```
响应示例：
```json
{ "code": 0, "msg": "登录成功", "data": { "token": "eyJhbGciOi…", "user": { "id": 1, "username": "admin", "nickname": "系统管理员", "role": "admin" } } }
```
说明：验证码一次性使用，有效期 5 分钟；账号被禁用返回 403。

---

## 三、内容（前台公开）

### 6. GET /api/categories
请求参数：`type`（`activity` | `book`，默认 `activity`）
响应示例：
```json
{ "code": 0, "msg": "ok", "data": [ { "id": 1, "name": "讲座论坛", "type": "activity", "sort": 10, "status": 1 } ] }
```

### 7. GET /api/activities
请求参数：`page`（默认 1）、`size`（默认 10，最大 50）、`categoryId`（可选）、`kw`（可选，匹配标题/摘要/地点）
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "total": 10, "page": 1, "size": 9, "list": [ { "id": 1, "category_id": 1, "category_name": "讲座论坛", "title": "京韵书香：北京中轴线的历史文脉", "cover": "images/tang_cover_lecture.svg", "summary": "从永定门到钟鼓楼…", "start_time": "2026-12-05 14:00:00", "location": "首图报告厅（一层东侧）", "views": 326, "status": 1 } ] } }
```

### 8. GET /api/activities/:id
请求参数：路径参数 `id`
响应示例（含浏览量 +1、相关活动、当前用户收藏状态）：
```json
{ "code": 0, "msg": "ok", "data": { "detail": { "id": 1, "title": "京韵书香：北京中轴线的历史文脉", "content": "北京中轴线全长约 7.8 公里…", "start_time": "2026-12-05 14:00:00", "end_time": "2026-12-05 16:00:00", "location": "首图报告厅（一层东侧）", "views": 327, "category_name": "讲座论坛" }, "related": [ { "id": 10, "title": "新春楹联书写体验", "cover": "images/tang_cover_reading.svg" } ], "isFavorite": false } }
```
错误：不存在或已下线返回 `code=404`。

### 9. GET /api/books
请求参数：`page`、`size`、`categoryId`、`kw`（匹配书名/作者/摘要/ISBN）
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "total": 12, "page": 1, "size": 8, "list": [ { "id": 1, "title": "北京城记", "author": "王军", "publisher": "生活·读书·新知三联书店", "cover": "images/tang_cover_book1.svg", "available": 1, "category_name": "历史文化", "views": 421 } ] } }
```

### 10. GET /api/books/:id
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "detail": { "id": 1, "title": "北京城记", "author": "王军", "publisher": "生活·读书·新知三联书店", "isbn": "9787108042156", "location": "三层中文图书借阅区 A-12-03", "available": 1, "content": "本书是记者王军…", "views": 422 }, "related": [ { "id": 7, "title": "万历十五年" } ], "isFavorite": false } }
```

### 11. GET /api/search
请求参数：`kw`（必填）、`type`（`all` | `activity` | `book`，默认 all）
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "kw": "北京", "type": "all", "total": 5, "activities": { "total": 2, "list": [ { "id": 1, "title": "京韵书香：北京中轴线的历史文脉" } ] }, "books": { "total": 3, "list": [ { "id": 1, "title": "北京城记" } ] } } }
```

---

## 四、个人中心（需登录）

### 12. GET /api/user/profile
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "user": { "id": 3, "username": "reader", "nickname": "爱读书的小唐", "email": "reader@tanglib.cn", "phone": "13800000003", "role": "user", "created_at": "2026-11-20 09:00:00" }, "favoriteCount": 4 } }
```

### 13. PUT /api/user/profile
请求体：
```json
{ "nickname": "爱读书的小唐", "email": "reader@tanglib.cn", "phone": "13800000003" }
```
响应示例：
```json
{ "code": 0, "msg": "资料已更新", "data": { "id": 3, "nickname": "爱读书的小唐", "email": "reader@tanglib.cn" } }
```

### 14. GET /api/user/favorites
请求参数：`page`、`size`
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "total": 4, "page": 1, "size": 5, "list": [ { "id": 1, "target_type": "activity", "target_id": 1, "target_title": "京韵书香：北京中轴线的历史文脉", "target_cover": "images/tang_cover_lecture.svg", "target_summary": "…", "target_start_time": "2026-12-05 14:00:00", "created_at": "2026-11-30 10:00:00" } ] } }
```

### 15. POST /api/user/favorites
请求体：
```json
{ "targetType": "activity", "targetId": 1 }
```
响应示例：
```json
{ "code": 0, "msg": "收藏成功", "data": { "id": 9 } }
```
说明：重复收藏返回已有记录（`msg = 已收藏`）。

### 16. DELETE /api/user/favorites/:id
响应示例：
```json
{ "code": 0, "msg": "已取消收藏", "data": null }
```

### 17. GET /api/comments
请求参数：`targetType`（activity/book）、`targetId`、`page`、`size`
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "total": 2, "page": 1, "size": 5, "list": [ { "id": 1, "content": "去年听过同系列的讲座，讲得很扎实。", "nickname": "爱读书的小唐", "created_at": "2026-11-30 11:00:00" } ] } }
```
说明：仅返回审核通过（status = 1）的评论。

### 18. POST /api/comments（需登录）
请求体：
```json
{ "targetType": "activity", "targetId": 1, "content": "期待这场讲座，已收藏。" }
```
响应示例：
```json
{ "code": 0, "msg": "评论已提交，审核通过后展示", "data": { "id": 12 } }
```

---

## 五、AI 能力

### 19. POST /api/ai/chat（SSE 流式）
请求体：
```json
{ "question": "本周有哪些讲座？", "history": [ { "role": "user", "content": "你好" }, { "role": "assistant", "content": "你好，我是 AI 馆员小图。" } ] }
```
响应头：`Content-Type: text/event-stream`
响应流示例：
```
data: {"delta":"本周"}
data: {"delta":"有以下"}
data: {"done":true,"model":"deepseek-ai/DeepSeek-V4-Flash","sources":[{"type":"activity","id":1,"title":"京韵书香…"}]}
data: [DONE]
```
说明：后端代理 SiliconFlow，密钥只存 `backend/.env`；先做站内 RAG 检索再拼接提示词；同一 IP 每分钟最多 10 次；上游异常时返回 `fallback: true` 的兜底文本。

---

## 六、后台接口（需登录，admin 或 editor）

### 20. GET /api/admin/stats/overview
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "totals": { "activity": 10, "book": 12, "user": 8, "comment": 2 }, "activityCategories": [ { "name": "讲座论坛", "count": 1 } ], "bookCategories": [ { "name": "历史文化", "count": 3 } ], "trend": [ { "date": "11-27", "activity": 1, "book": 1 } ], "topActivities": [ { "id": 3, "title": "少儿绘本剧场…", "views": 198 } ], "topBooks": [ { "id": 2, "title": "红楼梦", "views": 962 } ] } }
```

### 21. GET /api/admin/activities
请求参数：`page`、`size`、`kw`、`categoryId`、`status`（0 草稿 / 1 发布）
响应：同前列表结构，额外包含 `id, title, summary, start_time, location, views, status, category_name`。

### 22. GET /api/admin/activities/:id
响应：活动完整字段（含 `content`、`end_time`）

### 23. POST /api/admin/activities
请求体：
```json
{ "categoryId": 1, "title": "新活动标题", "cover": "images/tang_cover_lecture.svg", "summary": "列表摘要", "content": "活动详情正文，至少 10 个字符", "startTime": "2026-12-22T14:00", "endTime": "2026-12-22T16:00", "location": "首图报告厅", "status": 1 }
```
响应示例：
```json
{ "code": 0, "msg": "活动已创建", "data": { "id": 11 } }
```

### 24. PUT /api/admin/activities/:id
请求体同新增；响应：
```json
{ "code": 0, "msg": "活动已更新", "data": { "id": 11 } }
```

### 25. DELETE /api/admin/activities/:id
响应：
```json
{ "code": 0, "msg": "活动已删除", "data": null }
```

### 26. GET /api/admin/books
请求参数：`page`、`size`、`kw`、`categoryId`、`status`

### 27. GET /api/admin/books/:id
响应：馆藏完整字段（含 `content`、`isbn`、`available`）

### 28. POST /api/admin/books
请求体：
```json
{ "categoryId": 11, "title": "书名", "author": "作者", "publisher": "出版社", "isbn": "9787000000000", "cover": "images/tang_cover_book1.svg", "summary": "简介", "content": "详细介绍，至少 10 个字符", "location": "三层中文图书借阅区", "available": 1, "status": 1 }
```
响应：
```json
{ "code": 0, "msg": "馆藏已创建", "data": { "id": 13 } }
```

### 29. PUT /api/admin/books/:id
请求体同新增；响应 `{ "code": 0, "msg": "馆藏已更新", "data": { "id": 13 } }`

### 30. DELETE /api/admin/books/:id
响应 `{ "code": 0, "msg": "馆藏已删除", "data": null }`

### 31. GET /api/admin/categories
响应示例：
```json
{ "code": 0, "msg": "ok", "data": [ { "id": 1, "name": "讲座论坛", "type": "activity", "sort": 10, "status": 1, "created_at": "2026-11-27 09:00:00" } ] }
```

### 32. POST /api/admin/categories
请求体：
```json
{ "name": "亲子阅读", "type": "activity", "sort": 70, "status": 1 }
```
响应 `{ "code": 0, "msg": "分类已创建", "data": { "id": 16 } }`

### 33. PUT /api/admin/categories/:id
请求体同新增；响应 `{ "code": 0, "msg": "分类已更新", "data": null }`

### 34. DELETE /api/admin/categories/:id
响应 `{ "code": 0, "msg": "分类已删除", "data": null }`；分类下仍有内容时返回 `code=400` 与提示。

### 35. GET /api/admin/comments
请求参数：`page`、`size`、`status`（0 待审 / 1 通过 / 2 拒绝）、`kw`
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "total": 8, "page": 1, "size": 10, "list": [ { "id": 4, "content": "古琴雅集很难得…", "status": 0, "target_type": "activity", "target_id": 6, "target_title": "古琴与诗词·冬夜雅集", "nickname": "赵云", "created_at": "2026-12-01 19:30:00" } ] } }
```

### 36. PUT /api/admin/comments/:id/status
请求体：
```json
{ "status": 1 }
```
响应 `{ "code": 0, "msg": "评论已通过", "data": null }`

### 37. POST /api/admin/ai/summary
请求体：
```json
{ "title": "馆藏古籍数字展", "content": "本次展览精选馆藏地方志与舆图…" }
```
响应示例：
```json
{ "code": 0, "msg": "摘要生成成功", "data": { "summary": "展览以馆藏地方志与舆图呈现北京城市空间变迁，展期一个月。", "tags": ["古籍", "北京", "展览"] } }
```

### 38. GET /api/admin/users（仅 admin）
请求参数：`page`、`size`、`kw`、`role`
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "total": 8, "page": 1, "size": 10, "list": [ { "id": 2, "username": "editor", "nickname": "内容编辑", "role": "editor", "status": 1, "created_at": "2026-11-20 09:00:00" } ] } }
```

### 39. PUT /api/admin/users/:id（仅 admin）
请求体：
```json
{ "role": "editor", "status": 1 }
```
响应 `{ "code": 0, "msg": "用户信息已更新", "data": null }`；不允许修改自己的角色或状态。

### 40. GET /api/admin/logs（仅 admin）
请求参数：`page`、`size`、`kw`
响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "total": 8, "page": 1, "size": 10, "list": [ { "id": 8, "username": "admin", "action": "修改分类", "target": "分类", "detail": "调整活动分类排序", "ip": "127.0.0.1", "created_at": "2026-12-02 09:20:00" } ] } }
```

---

## 七、错误响应示例

```json
{ "code": 400, "msg": "用户名或密码错误", "data": null }
{ "code": 401, "msg": "登录已过期，请重新登录", "data": null }
{ "code": 403, "msg": "没有访问该功能的权限", "data": null }
{ "code": 404, "msg": "活动不存在或已下线", "data": null }
{ "code": 500, "msg": "服务器内部错误", "data": null }
```
