@echo off
setlocal enabledelayedexpansion

title CraftBridge Service Provider Onboarding Portal - CMD Launcher
cd /d "%~dp0"

echo ================================================================
echo   CraftBridge - Service Provider Onboarding Portal (CMD Runner)
echo ================================================================
echo.

echo [Step 1/5] Checking Node.js and npm...
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    pause
    exit /b 1
)
node -v
npm -v
echo.

echo [Step 2/5] Ensuring environment files exist...
if not exist "backend\.env" (
    copy /Y "backend\.env.example" "backend\.env" >nul
    echo Created backend\.env from backend\.env.example
) else (
    echo Found backend\.env
)
if not exist "frontend\.env" (
    copy /Y "frontend\.env.example" "frontend\.env" >nul
    echo Created frontend\.env from frontend\.env.example
) else (
    echo Found frontend\.env
)
echo.

echo [Step 3/5] Checking dependencies...
if not exist "backend\node_modules" (
    echo Installing backend dependencies...
    call npm --prefix backend install
    if errorlevel 1 exit /b 1
) else (
    echo backend\node_modules already present
)

if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    call npm --prefix frontend install
    if errorlevel 1 exit /b 1
) else (
    echo frontend\node_modules already present
)
echo.

echo [Step 4/5] Building backend TypeScript output...
call npm --prefix backend run build
if errorlevel 1 (
    echo [ERROR] Backend build failed.
    pause
    exit /b 1
)
echo.

echo [Step 5/5] Launching Backend API and Frontend UI in separate CMD windows...
start "CraftBridge Backend (Port 5000)" cmd /k "cd /d ""%~dp0backend"" && npm run dev"
timeout /t 3 /nobreak >nul
start "CraftBridge Frontend (Port 5173)" cmd /k "cd /d ""%~dp0frontend"" && npm run dev"

echo.
echo ================================================================
echo   Project launched!
echo   - Frontend App : http://localhost:5173
echo   - Backend API  : http://localhost:5000/api/health
echo   - Swagger Docs : http://localhost:5000/api-docs
echo ================================================================
echo.
pause
