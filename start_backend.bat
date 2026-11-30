@echo off
chcp 65001 >nul
rem ============================================================
rem 姓名：【唐翊斌】 | 学号：【24001010303】 |
rem 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
rem 文件：start_backend.bat
rem 用途：在项目根目录双击运行，一键启动后端服务（端口 9303）
rem ============================================================

setlocal
cd /d "%~dp0backend"

echo ============================================================
echo   首都图书馆（模仿）—— 后端服务启动
echo ============================================================

where node >nul 2>nul
if errorlevel 1 goto tang_no_node
if exist "node_modules" goto tang_start

echo [提示] 未检测到依赖，开始安装...
call cnpm i
if not errorlevel 1 goto tang_start
echo [提示] cnpm 安装失败，改用 npm 安装...
call npm i
if not errorlevel 1 goto tang_start
echo [错误] 依赖安装失败，请手动执行 cnpm i 或 npm i。
goto tang_end

:tang_no_node
echo [错误] 未检测到 Node.js，请先安装 Node.js 并加入 PATH。
goto tang_end

:tang_start
echo [提示] 后端地址：http://localhost:9303/
echo [提示] 静态首页：http://localhost:9303/index.html
echo [提示] 停止服务请在本窗口按 Ctrl+C
echo [提示] 正在打开浏览器...
start "" "http://localhost:9303/"
echo ------------------------------------------------------------
node server.js
echo.
echo [提示] 服务已停止。

:tang_end
pause
endlocal
