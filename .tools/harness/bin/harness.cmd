@echo off
rem harness.cmd - Windows launcher for Harness Engineering CLI
rem Uses the bundled Python (embeddable) to run the Python dispatcher.
setlocal
set "ROOT=%~dp0..\.."
set "PY=%ROOT%\python\python.exe"
set "DISPATCHER=%~dp0harness.py"
set "PYTHONUTF8=1"
set "PYTHONIOENCODING=utf-8"

if not exist "%PY%" (
  echo [harness] Python not found at "%PY%". 1>&2
  exit /b 1
)
if not exist "%DISPATCHER%" (
  echo [harness] Dispatcher not found at "%DISPATCHER%". 1>&2
  exit /b 1
)

"%PY%" "%DISPATCHER%" %*
exit /b %ERRORLEVEL%
