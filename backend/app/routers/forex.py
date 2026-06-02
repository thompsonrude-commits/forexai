from fastapi import APIRouter, HTTPException, Query
from app.services.forex_data import fetch_forex_daily, fetch_forex_weekly, synthesize_intraday, parse_symbol, PAIRS
from app.services.indicators import add_indicators, generate_signal
from app.services.forecaster import build_forecast_timeline
import pandas as pd

router = APIRouter(prefix="/api/forex", tags=["forex"])

@router.get("/pairs")
async def get_pairs():
    return {"pairs": PAIRS}

@router.get("/quote/{symbol:path}")
async def get_quote(symbol: str):
    """Get latest quote + signal for a currency pair (uses free FX_DAILY endpoint)."""
    try:
        from_sym, to_sym = parse_symbol(symbol)
        df = await fetch_forex_daily(from_sym, to_sym, outputsize="compact")
        df = add_indicators(df)
        signal = generate_signal(df)
        last = df.iloc[-1]
        prev = df.iloc[-2]
        change = float(last["close"] - prev["close"])
        change_pct = change / float(prev["close"]) * 100
        return {
            "symbol": symbol.upper(),
            "price": round(float(last["close"]), 6),
            "open": round(float(last["open"]), 6),
            "high": round(float(last["high"]), 6),
            "low": round(float(last["low"]), 6),
            "change": round(change, 6),
            "change_pct": round(change_pct, 4),
            "timestamp": str(df.index[-1]),
            "signal": signal,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/chart/{symbol:path}")
async def get_chart(
    symbol: str,
    interval: str = Query("daily", description="hourly | daily | weekly"),
    outputsize: str = Query("compact", description="compact | full"),
):
    """Get OHLC data + indicators for charting."""
    try:
        from_sym, to_sym = parse_symbol(symbol)

        if interval == "hourly":
            # Synthesize hourly candles from daily data (free tier)
            df_daily = await fetch_forex_daily(from_sym, to_sym, outputsize="compact")
            df = synthesize_intraday(df_daily, hours=120)
        elif interval == "weekly":
            df = await fetch_forex_weekly(from_sym, to_sym)
        else:
            df = await fetch_forex_daily(from_sym, to_sym, outputsize=outputsize)

        df = add_indicators(df)
        df = df.tail(300)

        candles = []
        for ts, row in df.iterrows():
            candles.append({
                "time": int(ts.timestamp()),
                "open":  round(float(row["open"]),  6),
                "high":  round(float(row["high"]),  6),
                "low":   round(float(row["low"]),   6),
                "close": round(float(row["close"]), 6),
                "ema_9":     round(float(row["ema_9"]),   6) if pd.notna(row.get("ema_9"))   else None,
                "ema_21":    round(float(row["ema_21"]),  6) if pd.notna(row.get("ema_21"))  else None,
                "ema_50":    round(float(row["ema_50"]),  6) if pd.notna(row.get("ema_50"))  else None,
                "bb_upper":  round(float(row["bb_upper"]),6) if pd.notna(row.get("bb_upper"))else None,
                "bb_mid":    round(float(row["bb_mid"]),  6) if pd.notna(row.get("bb_mid"))  else None,
                "bb_lower":  round(float(row["bb_lower"]),6) if pd.notna(row.get("bb_lower"))else None,
                "rsi":       round(float(row["rsi"]),     2) if pd.notna(row.get("rsi"))     else None,
                "macd":      round(float(row["macd"]),    6) if pd.notna(row.get("macd"))    else None,
                "macd_signal":round(float(row["macd_signal"]),6) if pd.notna(row.get("macd_signal")) else None,
                "macd_hist": round(float(row["macd_hist"]),6) if pd.notna(row.get("macd_hist"))else None,
            })
        return {"symbol": symbol.upper(), "interval": interval, "candles": candles}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/forecast/{symbol:path}")
async def get_forecast(symbol: str):
    """Get multi-horizon price forecasts."""
    try:
        from_sym, to_sym = parse_symbol(symbol)
        df_daily = await fetch_forex_daily(from_sym, to_sym, outputsize="full")
        df_daily = add_indicators(df_daily)

        # Use daily data for all forecasts
        forecast_data = build_forecast_timeline(df_daily, "daily")
        signal_data   = generate_signal(df_daily)

        return {
            "symbol": symbol.upper(),
            "last_price": forecast_data["last_price"],
            "forecasts": forecast_data["forecasts"],
            "signal_short_term": signal_data,
            "signal_long_term":  signal_data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/analysis/{symbol:path}")
async def get_analysis(symbol: str):
    """Full technical analysis breakdown."""
    try:
        from_sym, to_sym = parse_symbol(symbol)
        df = await fetch_forex_daily(from_sym, to_sym, outputsize="compact")
        df = add_indicators(df)

        sig = generate_signal(df)
        support    = round(float(df["low"].tail(20).min()),   6)
        resistance = round(float(df["high"].tail(20).max()),  6)
        last_price = round(float(df["close"].iloc[-1]),       6)

        return {
            "symbol": symbol.upper(),
            "last_price": last_price,
            "support":    support,
            "resistance": resistance,
            "short_term_signal": sig,
            "long_term_signal":  sig,
            "summary": _build_summary(sig, sig, last_price, support, resistance),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def _build_summary(sig_h, sig_d, price, support, resistance):
    short = sig_h["signal"]
    long  = sig_d["signal"]
    if short == "BUY" and long == "BUY":
        return "Both short-term and long-term indicators are bullish. Strong buying opportunity. Consider entering a long position with stop-loss near support."
    elif short == "SELL" and long == "SELL":
        return "Both short-term and long-term indicators are bearish. Strong selling opportunity. Consider entering a short position with stop-loss near resistance."
    elif short == "BUY" and long == "SELL":
        return "Short-term signals are bullish but long-term trend is bearish. Caution advised — this may be a short-lived bounce. Wait for trend confirmation."
    elif short == "SELL" and long == "BUY":
        return "Short-term pullback within a longer uptrend. This may be a buying dip opportunity for patient traders."
    else:
        return "Mixed signals. The market is consolidating. Wait for a breakout above resistance or below support before entering."
