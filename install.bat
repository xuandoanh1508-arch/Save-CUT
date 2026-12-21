@echo off
set "S=%~dp0SumaCut"
set "D=%APPDATA%\Adobe\CEP\extensions\SumaCut"
if not exist "%S%\CSXS\manifest.xml" (echo Hay giai nen file zip truoc. & pause & exit /b)
if not exist "%APPDATA%\Adobe\CEP\extensions" mkdir "%APPDATA%\Adobe\CEP\extensions"
rmdir "%D%" 2>nul
if exist "%D%" rmdir /S /Q "%D%"
mklink /J "%D%" "%S%"
for %%v in (11 12 13) do reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f
echo Xong. Khoi dong lai Illustrator. Khong xoa hoac di chuyen thu muc nay.
pause
