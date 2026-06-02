# ForexAI — Forex Trading Forecast App

AI-powered forex analysis with real-time data, technical indicators, and multi-horizon price forecasting (1h → 30d).

## Features
- **Live Quotes** — Real-time prices for 12 major currency pairs
- **Trading Signals** — BUY / SELL / HOLD with confidence scores
- **Technical Indicators** — RSI, MACD, Bollinger Bands, EMA, Stochastic, CCI, Williams %R, ATR
- **Multi-Horizon Forecasts** — 1h, 2h, 3h, 4h, 6h, 8h, 12h, 24h, 2d, 3d, 5d, 7d, 14d, 30d
- **Interactive Charts** — Candlestick + overlays via TradingView Lightweight Charts
- **Watchlist** — Save and monitor your favourite pairs
- **Alerts** — Set price-level or signal-based alerts
- **User Auth** — JWT-based accounts

## Setup

### 1. Get a Free API Key
Sign up at [Alpha Vantage](https://www.alphavantage.co/support/#api-key) — it's free.

### 2. Start the Backend
```
cd backend
start.bat
```
Then open `backend/.env` and set:
```
ALPHA_VANTAGE_API_KEY=your_key_here
```

### 3. Start the Frontend
```
cd frontend
start.bat
```

Open http://localhost:3000 in your browser.

## Tech Stack
- **Frontend**: Next.js 14, TypeScript, TailwindCSS, TradingView Lightweight Charts, Zustand
- **Backend**: FastAPI, Python, SQLAlchemy, SQLite
- **ML/Analysis**: NumPy, Pandas, Scikit-learn, TensorFlow (LSTM)
- **Data**: Alpha Vantage Forex API

## Project Structure
```
trade forecast/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app entry
│   │   ├── config.py        # Settings
│   │   ├── database.py      # SQLAlchemy async DB
│   │   ├── models.py        # DB models
│   │   ├── auth.py          # JWT auth
│   │   ├── routers/
│   │   │   ├── auth.py      # /api/auth/*
│   │   │   ├── forex.py     # /api/forex/*
│   │   │   ├── watchlist.py # /api/watchlist/*
│   │   │   └── alerts.py    # /api/alerts/*
│   │   └── services/
│   │       ├── forex_data.py   # Alpha Vantage fetching
│   │       ├── indicators.py   # Technical indicators engine
│   │       └── forecaster.py   # Price forecasting (LSTM + linear)
│   └── requirements.txt
└── frontend/
    └── src/
        ├── app/
        │   ├── page.tsx         # Landing page
        │   ├── dashboard/       # Market overview
        │   ├── trade/[symbol]/  # Chart + Forecast + Analysis
        │   ├── watchlist/       # User watchlist
        │   ├── alerts/          # Price alerts
        │   ├── login/           # Auth
        │   └── register/
        ├── components/
        │   ├── TradingChart.tsx    # Candlestick chart
        │   ├── ForecastTimeline.tsx
        │   ├── IndicatorPanel.tsx
        │   └── SignalBadge.tsx
        ├── lib/api.ts           # Axios API client
        └── store/useAuthStore.ts # Zustand auth state
```

## Disclaimer
ForexAI is for informational purposes only. Forex trading carries significant financial risk.
Forecasts are generated algorithmically and do not guarantee future results.
Always conduct your own research and consult a financial advisor.
