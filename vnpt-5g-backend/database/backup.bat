@echo off
REM Sao luu CSDL tren Windows. Neu dung XAMPP, sua MYSQL_BIN cho dung thu muc.
REM Dung: database\backup.bat
chcp 65001 >nul
set MYSQL_BIN=C:\Program Files\MySQL\MySQL Server 26.10\bin
if not exist "%~dp0backups" mkdir "%~dp0backups"
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd_HHmmss"') do set NGAY=%%i
set FILE=%~dp0backups\vnpt_5g_db_%NGAY%.sql
"%MYSQL_BIN%\mysqldump" -u root -p --single-transaction --set-gtid-purged=OFF --routines --triggers --default-character-set=utf8mb4 --databases vnpt_5g_db > "%FILE%"
echo Da sao luu: %FILE%
