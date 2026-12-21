@echo off
setlocal

echo Syncing backend/frontend sources to root...
copy /Y backend\*.gs . >nul
copy /Y frontend\Index.html . >nul
for %%F in (frontend\partials\*.html) do copy /Y "%%F" ".\%%~nxF" >nul

if not exist tools\pre-push-check.sh (
  echo [ERROR] tools\pre-push-check.sh not found.
  pause
  exit /b 1
)

set "BASH_EXE=bash"
where bash >nul 2>nul
if errorlevel 1 (
  if exist "C:\Program Files\Git\bin\bash.exe" set "BASH_EXE=C:\Program Files\Git\bin\bash.exe"
)
"%BASH_EXE%" -c "exit 0" >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Bash not found. Run tools/pre-push-check.sh in Git Bash or WSL, then push.
  pause
  exit /b 1
)

echo Running pre-push verification gate...
"%BASH_EXE%" tools/pre-push-check.sh
if errorlevel 1 (
  echo [ERROR] Pre-push check failed. Push aborted.
  pause
  exit /b 1
)

echo Pushing to GAS...
clasp push
if errorlevel 1 (
  echo [ERROR] clasp push failed.
  pause
  exit /b 1
)

echo Done!
pause
exit /b 0
