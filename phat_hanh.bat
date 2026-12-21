@echo off
set /p V=Nhap so phien ban moi (vi du 1.2.1): 
set /p R=Can khoi dong lai Illustrator sau khi cap nhat? (y/n): 
if /i "%R%"=="y" (powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0phat_hanh.ps1" -Version "%V%" -Restart) else (powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0phat_hanh.ps1" -Version "%V%")
echo Xong. Bay gio dua thu muc len GitHub (commit va push).
pause
