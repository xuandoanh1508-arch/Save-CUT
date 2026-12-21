@echo off
echo Hay dong Illustrator truoc khi tiep tuc.
pause
set "D=%APPDATA%\Adobe\CEP\extensions\SumaCut"
rmdir "%D%" 2>nul
if exist "%D%" rmdir /S /Q "%D%"
for /d %%f in ("%LOCALAPPDATA%\Temp\cep_cache\*com.suma*") do rmdir /S /Q "%%f"
if exist "%D%" (echo Chua go duoc.) else (echo Da go xong.)
pause
