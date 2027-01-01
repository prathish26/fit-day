@echo off
title Fit Day
cd /d "%~dp0"
py -3 serve.py %*
pause
