@echo off
cd /d "%~dp0"
echo.
echo  Sito ImperPro in locale: http://localhost:5500
echo  Premi Ctrl+C per fermare il server.
echo.
start "" "http://localhost:5500"
python -m http.server 5500
pause
