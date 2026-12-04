@echo off
REM Phuc hoi CSDL tren Windows (GHI DE du lieu hien tai).
REM Dung: database\restore.bat database\backups\vnpt_5g_db_YYYYMMDD_HHMMSS.sql
chcp 65001 >nul
set MYSQL_BIN=C:\Program Files\MySQL\MySQL Server 26.10\bin
if "%~1"=="" (echo Can duong dan file sao luu & exit /b 1)
"%MYSQL_BIN%\mysql" -u root -p --default-character-set=utf8mb4 < "%~1"
echo Da phuc hoi tu: %~1
