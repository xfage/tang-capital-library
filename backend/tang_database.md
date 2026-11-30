# 数据库记录（tang_database.md）

> 姓名：【唐翊斌】 | 学号：【24001010303】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
>
> 说明：本文件按执行顺序记录所有建库、建表、改表与测试数据 INSERT 语句，仅凭本文件即可在新机器上完整重建数据库。
> 连接凭据存放在 `backend/.env`（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），不在此处记录。

---

## 1. 创建数据库

执行时间：2026-11-30

```sql
CREATE DATABASE IF NOT EXISTS `tang_capital_library`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE `tang_capital_library`;
```

---

## 2. 数据表

（暂无，建表 SQL 将按执行顺序追加于此）

---

## 3. 测试数据

（暂无，建表后每表插入至少 8 条有真实业务意义的测试数据，INSERT 语句追加于此）
