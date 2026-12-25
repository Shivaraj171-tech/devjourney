@echo off
title Robot labs
if not exist "%~dp0python\python.exe" goto notextracted
set PYTHONUTF8=1
cd /d "%~dp0"
"%~dp0python\python.exe" -m labs.manipulators %*
if "%~1"=="" pause
exit /b

:notextracted
echo This file can't find the rest of the course.
echo Right-click the zip file, choose "Extract All", and start this file from the new folder.
pause
exit /b 1
