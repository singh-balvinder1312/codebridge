@echo off
REM Starts the Spring Boot backend on http://localhost:8080 using the in-memory H2 "dev" profile.
REM Requires JDK 21 (JAVA_HOME must point to it). No PostgreSQL needed.
cd /d "%~dp0backend"
REM If JAVA_HOME is missing or stale (e.g. after a Java auto-update), use the newest JDK installed
if not exist "%JAVA_HOME%\bin\java.exe" (
  for /d %%D in ("%USERPROFILE%\.jdks\*" "C:\Program Files\Java\jdk*") do if exist "%%D\bin\java.exe" set "JAVA_HOME=%%D"
)
echo Using JAVA_HOME=%JAVA_HOME%
REM Stop an earlier backend that is still holding port 8080
for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":8080 " ^| findstr LISTENING') do taskkill /PID %%P /F >nul 2>&1
set SPRING_PROFILES_ACTIVE=dev
call mvnw.cmd spring-boot:run
