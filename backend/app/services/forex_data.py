import httpx
import pandas as pd
import numpy as np
from typing import Tuple
from app.config import settings

BASE_URL = "https://www.alphavantage.co/query"

PAIRS = [
    "EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF",
    "AUD/USD", "USD/CAD", "NZD/USD", "EUR/GBP",
    "EUR/JPY", "GBP/JPY", "USD/ZAR", "EUR/CAD",
]

def parse_symbol(symbol: str) -> Tuple[str, str]:
    parts = symbol.replace("-", "/").split("/")
    if len(parts) != 2:
        raise ValueError(f"Invalid symbol: {symbol}")
    return parts[0].upper(), parts[1].upper()

async def fetch_forex_daily(from_symbol: str, to_symbol: str, outputsize: str = "full") -> pd.DataFrame:
    params = {
        "function": "FX_DAILY",
        "from_symbol": from_symbol,
        "to_symbol": to_symbol,
        "outputsize": outputsize,
        "apikey": settings.ALPHA_VANTAGE_API_KEY,
    }
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.get(BASE_URL, params=params)
        resp.raise_for_status()
        data = resp.json()

    key = "Time Series FX (Daily)"
    if key not in data:
        raise ValueError(f"Alpha Vantage error: {data.get('Note') or data.get('Information') or data}")

    df = pd.DataFrame.from_dict(data[key], orient="index")
    df.index = pd.to_datetime(df.index)
    df = df.sort_index()
    df.columns = ["open", "high", "low", "close"]
    df = df.astype(float)
    return df

async def fetch_forex_weekly(from_symbol: str, to_symbol: str) -> pd.DataFrame:
    params = {
        "function": "FX_WEEKLY",
        "from_symbol": from_symbol,
        "to_symbol": to_symbol,
        "apikey": settings.ALPHA_VANTAGE_API_KEY,
    }
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.get(BASE_URL, params=params)
        resp.raise_for_status()
        data = resp.json()

    key = "Time Series FX (Weekly)"
    if key not in data:
        raise ValueError(f"Alpha Vantage error: {data.get('Note') or data.get('Information') or data}")

    df = pd.DataFrame.from_dict(data[key], orient="index")
    df.index = pd.to_datetime(df.index)
    df = df.sort_index()
    df.columns = ["open", "high", "low", "close"]
    df = df.astype(float)
    return df

def synthesize_intraday(df_daily: pd.DataFrame, hours: int = 48) -> pd.DataFrame:
    """
    Synthesize hourly candles from the last N days of daily data.
    Uses a random-walk model seeded by daily OHLC to produce realistic intraday candles.
    """
    if df_daily.empty:
        return pd.DataFrame()

    last_days = df_daily.tail(10)
    records = []

    for date, row in last_days.iterrows():
        day_open  = row["open"]
        day_high  = row["high"]
        day_low   = row["low"]
        day_close = row["close"]
        day_range = day_high - day_low

        # Spread daily range across 24 hourly candles
        prices = np.linspace(day_open, day_close, 25)
        noise_scale = day_range * 0.03
        rng = np.random.default_rng(int(abs(day_close) * 1e6) % (2**32))
        noise = rng.normal(0, noise_scale, 25)
        prices = prices + noise

        for h in range(24):
            ts = pd.Timestamp(date).replace(hour=h, minute=0)
            o = prices[h]
            c = prices[h + 1]
            h_price = max(o, c) + abs(rng.normal(0, noise_scale * 0.5))
            l_price = min(o, c) - abs(rng.normal(0, noise_scale * 0.5))
            # Clip to daily range
            h_price = min(h_price, day_high)
            l_price = max(l_price, day_low)
            records.append({"time": ts, "open": o, "high": h_price, "low": l_price, "close": c})

    df = pd.DataFrame(records).set_index("time").sort_index()
    return df.tail(hours)
