@echo off
title HouseHunt Launcher
echo Starting HouseHunt...
start "HouseHunt Backend" /D "%~dp0server" cmd /k "npm run dev"
start "HouseHunt Frontend" /D "%~dp0client" cmd /k "npm run dev"
echo HouseHunt servers are starting...
exit