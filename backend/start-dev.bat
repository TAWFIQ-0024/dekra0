@echo off
:: ============================================================
:: start-dev.bat — DEKRA Backend Dev Launcher
:: Starts MariaDB (XAMPP) automatically, then runs the backend
:: ============================================================

echo.
echo ============================================
echo   DEKRA Backend — Dev Launcher
echo ============================================
echo.

:: Step 1: Check if MariaDB is already running on port 3306
echo [1/3] Checking if MariaDB is running...
C:\xampp\mysql\bin\mysqladmin.exe -u root --connect-timeout=2 ping >nul 2>&1
IF %ERRORLEVEL% EQU 0 (
    echo       MariaDB already running OK
) ELSE (
    echo       MariaDB not running — starting it now...
    start /B "" "C:\xampp\mysql\bin\mysqld.exe" --standalone
    echo       Waiting for MariaDB to be ready...
    :WAIT_LOOP
    timeout /t 2 /nobreak >nul
    C:\xampp\mysql\bin\mysqladmin.exe -u root --connect-timeout=2 ping >nul 2>&1
    IF %ERRORLEVEL% NEQ 0 GOTO WAIT_LOOP
    echo       MariaDB started successfully!
)

:: Step 2: Kill any stale process on port 5000
echo.
echo [2/3] Checking port 5000...
FOR /F "tokens=5" %%P IN ('netstat -ano ^| findstr ":5000 " ^| findstr "LISTENING"') DO (
    echo       Killing stale process PID %%P on port 5000...
    taskkill /PID %%P /F >nul 2>&1
)
echo       Port 5000 is free.

:: Step 3: Start the backend
echo.
echo [3/3] Starting backend with nodemon...
echo.
cd /d %~dp0
npx nodemon src/index.js
