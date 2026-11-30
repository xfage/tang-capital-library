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

---

## 4. POST /api/db/connect

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/db/connect` |
| HTTP 方法 | `POST` |
| 功能说明 | 使用页面输入的用户名与密码测试 MySQL 连接，成功返回连接信息，失败返回可读错误提示 |
| 请求参数 | Body（JSON）：`tangUser` 数据库用户名（必填）、`tangPassword` 数据库密码（必填） |
| 请求示例 | 见下方 JSON |
| 响应示例 | 成功、失败示例见下方 |
| 修改时间 | 2026-11-30 |

请求示例：

```json
{
  "tangUser": "root",
  "tangPassword": "你的数据库密码"
}
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "tangUser": "root",
    "tangHost": "localhost",
    "tangDatabase": "tang_capital_library",
    "tangServerVersion": "8.0.30",
    "tangTableCount": 0,
    "tangCostMs": 19
  }
}
```

失败响应示例（密码错误）：

```json
{
  "code": 1001,
  "msg": "用户名或密码错误，数据库拒绝连接",
  "data": {
    "tangErrorCode": "ER_ACCESS_DENIED_ERROR",
    "tangErrorDetail": "Access denied for user 'root'@'localhost' (using password: YES)"
  }
}
```

参数缺失响应示例：

```json
{ "code": 1000, "msg": "用户名和密码不能为空", "data": null }
```

常见失败提示：

| tangErrorCode | 提示信息 |
| --- | --- |
| `ER_ACCESS_DENIED_ERROR` | 用户名或密码错误，数据库拒绝连接 |
| `ER_DBACCESS_DENIED_ERROR` | 该账号没有访问目标数据库的权限 |
| `ER_BAD_DB_ERROR` | 目标数据库不存在 |
| `ECONNREFUSED` | MySQL 服务未启动或端口不可达 |
| `ETIMEDOUT` | 连接数据库超时 |
| `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` | 数据库认证失败，请检查用户名与密码 |
