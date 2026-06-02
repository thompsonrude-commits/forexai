@echo off
echo Starting ForexAI Backend...
cd /d "%~dp0"
if not exist ".env" (
  copy .env.example .env
  echo Created .env file - please add your Alpha Vantage API key
)
if not exist "venv" (
  echo Creating virtual environment...
  python -m venv venv
)
call venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
