@echo off
title ReWeave Backend (Flask)
echo Starting ReWeave Backend Server...
cd /d "%~dp0backend"
python seed_data.py
python app.py
pause
