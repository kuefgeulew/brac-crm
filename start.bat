@echo off
setlocal enabledelayedexpansion

set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"
set "VENV=%BACKEND%\.venv"
set "VENV_PY=%VENV%\Scripts\python.exe"
set "VENV_PIP=%VENV%\Scripts\pip.exe"

echo ============================================
echo  BRAC Bank Credit Risk Intelligence Platform
echo  Pilot v1.0 -- Starting...
echo ============================================
echo.

:: ---- Prerequisite checks ----
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python 3.11+ not found. Please install from python.org
    pause & exit /b 1
)

node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js 18+ not found. Please install from nodejs.org
    pause & exit /b 1
)

:: ---- Step 1: Python virtual environment + dependencies ----
echo [1/5] Setting up Python environment...
cd /d "%BACKEND%"

if not exist "%VENV_PY%" (
    echo       Creating virtual environment in backend\.venv ...
    python -m venv .venv
    if errorlevel 1 (
        echo ERROR: Failed to create virtual environment.
        pause & exit /b 1
    )
)

"%VENV_PY%" -m pip install --upgrade pip --quiet
"%VENV_PIP%" install -r requirements.txt --quiet --no-warn-script-location
if errorlevel 1 (
    echo ERROR: pip install failed. Check backend\requirements.txt
    pause & exit /b 1
)

:: ---- Step 2: Database and ML models ----
echo [2/5] Checking database and ML models...
if not exist data\brac_crm.db (
    echo       Seeding database -- first run, takes ~30 seconds...
    "%VENV_PY%" seed_data.py
    if errorlevel 1 (
        echo ERROR: seed_data.py failed. Check Python dependencies.
        pause & exit /b 1
    )
) else (
    echo       Database found.
)

if not exist ml\ews_model.pkl (
    echo       Training ML models -- first run, takes ~30 seconds...
    "%VENV_PY%" ml\train_ews_model.py
    if errorlevel 1 (
        echo ERROR: train_ews_model.py failed.
        pause & exit /b 1
    )
) else (
    echo       ML models found.
    "%VENV_PY%" -c "import sqlite3; c=sqlite3.connect('data/brac_crm.db'); exit(0 if c.execute('SELECT COUNT(*) FROM stress_scores').fetchone()[0]>0 else 1)" >nul 2>&1
    if errorlevel 1 (
        echo       Populating stress scores from ML models...
        "%VENV_PY%" ml\train_ews_model.py
    )
)

:: ---- Step 3: API server ----
echo [3/5] Starting API server on port 8000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8000.*LISTENING"') do taskkill /F /PID %%a >nul 2>&1
start "BRAC CRM API" /min cmd /k "cd /d "%BACKEND%" && set RIA_USE_SEMANTIC=0 && "%VENV_PY%" -m uvicorn main:app --port 8000"

call :wait_seconds 3
call :wait_for_api

:: ---- Step 4: Frontend ----
echo [4/5] Preparing frontend...
cd /d "%FRONTEND%"
if not exist node_modules (
    echo       Installing npm packages -- first run, takes ~60 seconds...
    call npm install --silent
)

echo [5/5] Starting frontend on http://localhost:5173...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173.*LISTENING"') do taskkill /F /PID %%a >nul 2>&1
start "BRAC CRM Frontend" /min cmd /k "cd /d "%FRONTEND%" && npm run dev"
call :wait_seconds 5

:: ========================================
:: Browser launch: Brave ^> Edge ^> Chrome ^> Default
:: ========================================
echo.
echo Detecting browser...

set "TARGET_URL=http://localhost:5173/login"
set "BROWSER_NAME="
set "BROWSER_PATH="

if exist "%LOCALAPPDATA%\BraveSoftware\Brave-Browser\Application\brave.exe" (
    set "BROWSER_PATH=%LOCALAPPDATA%\BraveSoftware\Brave-Browser\Application\brave.exe"
    set "BROWSER_NAME=Brave Browser"
)
if not defined BROWSER_PATH (
    if exist "%PROGRAMFILES%\BraveSoftware\Brave-Browser\Application\brave.exe" (
        set "BROWSER_PATH=%PROGRAMFILES%\BraveSoftware\Brave-Browser\Application\brave.exe"
        set "BROWSER_NAME=Brave Browser"
    )
)
if not defined BROWSER_PATH (
    if exist "%PROGRAMFILES(X86)%\BraveSoftware\Brave-Browser\Application\brave.exe" (
        set "BROWSER_PATH=%PROGRAMFILES(X86)%\BraveSoftware\Brave-Browser\Application\brave.exe"
        set "BROWSER_NAME=Brave Browser"
    )
)
if not defined BROWSER_PATH (
    if exist "%PROGRAMFILES(X86)%\Microsoft\Edge\Application\msedge.exe" (
        set "BROWSER_PATH=%PROGRAMFILES(X86)%\Microsoft\Edge\Application\msedge.exe"
        set "BROWSER_NAME=Microsoft Edge"
    )
)
if not defined BROWSER_PATH (
    if exist "%PROGRAMFILES%\Microsoft\Edge\Application\msedge.exe" (
        set "BROWSER_PATH=%PROGRAMFILES%\Microsoft\Edge\Application\msedge.exe"
        set "BROWSER_NAME=Microsoft Edge"
    )
)
if not defined BROWSER_PATH (
    if exist "%PROGRAMFILES%\Google\Chrome\Application\chrome.exe" (
        set "BROWSER_PATH=%PROGRAMFILES%\Google\Chrome\Application\chrome.exe"
        set "BROWSER_NAME=Google Chrome"
    )
)
if not defined BROWSER_PATH (
    if exist "%PROGRAMFILES(X86)%\Google\Chrome\Application\chrome.exe" (
        set "BROWSER_PATH=%PROGRAMFILES(X86)%\Google\Chrome\Application\chrome.exe"
        set "BROWSER_NAME=Google Chrome"
    )
)
if not defined BROWSER_PATH (
    if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" (
        set "BROWSER_PATH=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
        set "BROWSER_NAME=Google Chrome"
    )
)

if defined BROWSER_PATH (
    echo       Launching in %BROWSER_NAME%...
    start "" "%BROWSER_PATH%" --new-window "%TARGET_URL%"
) else (
    echo       No supported browser found. Using system default...
    set "BROWSER_NAME=System Default"
    start %TARGET_URL%
)

echo.
echo ============================================
echo  Platform ready.
echo.
echo  Login:    http://localhost:5173/login
echo  API Docs: http://localhost:8000/docs
echo.
echo  Modules:
echo    Dashboard: http://localhost:5173/dashboard
echo    EWS:       http://localhost:5173/ews
echo    CLO:       http://localhost:5173/clo
echo    RIA:       http://localhost:5173/ria
echo.
echo  Demo users (click to login -- no password):
echo    Farhana Islam   -- Risk Officer
echo    Karim Ahmed     -- Relationship Manager
echo    Mohammed Rahman -- Risk Head
echo.
echo  Browser: %BROWSER_NAME%
echo  Python:  backend\.venv (isolated from global packages)
echo ============================================
echo.
echo  Both server windows are running minimized.
echo  Press any key to exit this launcher.
pause >nul
goto :eof

:: ---- Helpers (work in interactive and CI shells) ----
:wait_seconds
set /a PING_COUNT=%~1+1
ping -n %PING_COUNT% 127.0.0.1 >nul 2>&1
exit /b 0

:wait_for_api
echo       Waiting for API to respond...
set /a API_TRIES=0
:api_poll
set /a API_TRIES+=1
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri 'http://127.0.0.1:8000/' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
    echo       API is ready.
    exit /b 0
)
if %API_TRIES% geq 30 (
    echo WARNING: API did not respond within 30 seconds. Check the BRAC CRM API window.
    exit /b 0
)
ping -n 2 127.0.0.1 >nul 2>&1
goto api_poll
