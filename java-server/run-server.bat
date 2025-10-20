@echo off
setlocal

REM 设置临时目录，避免路径中的空格问题
set TEMP_MAVEN_HOME=%TEMP%\maven-wrapper
if not exist "%TEMP_MAVEN_HOME%" mkdir "%TEMP_MAVEN_HOME%"

REM 直接使用系统Maven（如果存在）
where mvn >nul 2>&1
if %errorlevel% equ 0 (
    echo Using system Maven...
    mvn spring-boot:run
    goto :end
)

REM 如果系统Maven不存在，尝试使用Maven Wrapper但绕过路径问题
echo Maven not found in PATH. Please install Maven or use the Maven Wrapper manually.
echo.
echo To run the server manually:
echo 1. Open a new Command Prompt (not PowerShell)
echo 2. Navigate to this directory: %CD%
echo 3. Run: .\mvnw.cmd spring-boot:run
echo.
pause

:end
endlocal
