# 接口记录（tang_interface.md）

> 姓名：【唐翊斌】 | 学号：【24001010303】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
>
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code = 0` 表示成功，非 0 表示失败。
> 所有接口以 `/api` 为前缀，服务端口固定 `9303`，后端已开启全量跨域。

---

## 1. GET /api/site/info

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/site/info` |
| HTTP 方法 | `GET` |
| 功能说明 | 获取项目基础信息（项目名称、类别、作者、学号） |
| 请求参数 | 无（无 Query、无 Body） |
| 请求示例 | `GET http://localhost:9303/api/site/info` |
| 响应示例 | 见下方 JSON |
| 修改时间 | 2026-11-30 |

```json
{
  "code": 0,
  "msg": "获取项目信息成功",
  "data": {
    "tangProjectName": "首都图书馆",
    "tangProjectCategory": "模仿",
    "tangDescription": "以首都图书馆官网为参照进行模仿实现的全栈项目",
    "tangAuthor": "唐翊斌",
    "tangStudentNo": "24001010303"
  }
}
```

---

## 2. GET /api/health

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/health` |
| HTTP 方法 | `GET` |
| 功能说明 | 服务健康检查，返回服务名、端口、MySQL 连通状态、服务器时间 |
| 请求参数 | 无（无 Query、无 Body） |
| 请求示例 | `GET http://localhost:9303/api/health` |
| 响应示例 | 见下方 JSON |
| 修改时间 | 2026-11-30 |

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "tangService": "tang-capital-library-api",
    "tangPort": 9303,
    "tangDbConnected": true,
    "tangServerTime": "2026-11-30T06:10:00.000Z"
  }
}
```

---

## 3. 通用错误响应

| 场景 | HTTP 状态码 | 响应示例 |
| --- | --- | --- |
| 接口不存在 | 404 | `{ "code": 404, "msg": "接口不存在", "data": null }` |
| 服务器内部错误 | 500 | `{ "code": 500, "msg": "服务器内部错误", "data": null }` |
