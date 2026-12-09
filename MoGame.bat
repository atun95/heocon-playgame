@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Tro choi di cho
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0mo-game.ps1"
