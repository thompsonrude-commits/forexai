import pandas as pd
import numpy as np

def add_indicators(df: pd.DataFrame) -> pd.DataFrame:
    """Add a full suite of technical indicators to OHLC dataframe."""
    close = df["close"]
    high = df["high"]
    low = df["low"]

    # --- Trend ---
    df["ema_9"]  = close.ewm(span=9,  adjust=False).mean()
    df["ema_21"] = close.ewm(span=21, adjust=False).mean()
    df["ema_50"] = close.ewm(span=50, adjust=False).mean()
    df["ema_200"]= close.ewm(span=200, adjust=False).mean()
    df["sma_20"] = close.rolling(20).mean()
    df["sma_50"] = close.rolling(50).mean()

    # --- MACD ---
    ema12 = close.ewm(span=12, adjust=False).mean()
    ema26 = close.ewm(span=26, adjust=False).mean()
    df["macd"]        = ema12 - ema26
    df["macd_signal"] = df["macd"].ewm(span=9, adjust=False).mean()
    df["macd_hist"]   = df["macd"] - df["macd_signal"]

    # --- RSI ---
    delta = close.diff()
    gain  = delta.clip(lower=0).rolling(14).mean()
    loss  = (-delta.clip(upper=0)).rolling(14).mean()
    rs    = gain / loss.replace(0, np.nan)
    df["rsi"] = 100 - (100 / (1 + rs))

    # --- Bollinger Bands ---
    df["bb_mid"]   = close.rolling(20).mean()
    bb_std         = close.rolling(20).std()
    df["bb_upper"] = df["bb_mid"] + 2 * bb_std
    df["bb_lower"] = df["bb_mid"] - 2 * bb_std
    df["bb_width"] = (df["bb_upper"] - df["bb_lower"]) / df["bb_mid"]

    # --- Stochastic Oscillator ---
    low14  = low.rolling(14).min()
    high14 = high.rolling(14).max()
    df["stoch_k"] = 100 * (close - low14) / (high14 - low14).replace(0, np.nan)
    df["stoch_d"] = df["stoch_k"].rolling(3).mean()

    # --- ATR ---
    tr = pd.concat([
        high - low,
        (high - close.shift()).abs(),
        (low  - close.shift()).abs()
    ], axis=1).max(axis=1)
    df["atr"] = tr.rolling(14).mean()

    # --- Williams %R ---
    df["williams_r"] = -100 * (high14 - close) / (high14 - low14).replace(0, np.nan)

    # --- CCI ---
    typical = (high + low + close) / 3
    df["cci"] = (typical - typical.rolling(20).mean()) / (0.015 * typical.rolling(20).std())

    # --- Volume proxy (price change magnitude) ---
    df["momentum"] = close.diff(10)
    df["roc"]      = close.pct_change(10) * 100

    return df.dropna()

def generate_signal(df: pd.DataFrame) -> dict:
    """Generate a trading signal from the last row of indicators."""
    if df.empty or len(df) < 2:
        return {"signal": "HOLD", "confidence": 0, "reasons": []}

    row  = df.iloc[-1]
    prev = df.iloc[-2]
    score = 0
    reasons = []

    # EMA crossover
    if row["ema_9"] > row["ema_21"] and prev["ema_9"] <= prev["ema_21"]:
        score += 2
        reasons.append("EMA 9 crossed above EMA 21 (bullish)")
    elif row["ema_9"] < row["ema_21"] and prev["ema_9"] >= prev["ema_21"]:
        score -= 2
        reasons.append("EMA 9 crossed below EMA 21 (bearish)")
    elif row["ema_9"] > row["ema_21"]:
        score += 1
        reasons.append("EMA 9 above EMA 21 (uptrend)")
    else:
        score -= 1
        reasons.append("EMA 9 below EMA 21 (downtrend)")

    # Price vs EMA 50
    if row["close"] > row["ema_50"]:
        score += 1
        reasons.append("Price above EMA 50 (bullish bias)")
    else:
        score -= 1
        reasons.append("Price below EMA 50 (bearish bias)")

    # MACD
    if row["macd"] > row["macd_signal"] and prev["macd"] <= prev["macd_signal"]:
        score += 2
        reasons.append("MACD bullish crossover")
    elif row["macd"] < row["macd_signal"] and prev["macd"] >= prev["macd_signal"]:
        score -= 2
        reasons.append("MACD bearish crossover")
    elif row["macd_hist"] > 0:
        score += 1
        reasons.append("MACD histogram positive")
    else:
        score -= 1
        reasons.append("MACD histogram negative")

    # RSI
    if row["rsi"] < 30:
        score += 2
        reasons.append(f"RSI oversold ({row['rsi']:.1f})")
    elif row["rsi"] > 70:
        score -= 2
        reasons.append(f"RSI overbought ({row['rsi']:.1f})")
    elif 40 < row["rsi"] < 60:
        reasons.append(f"RSI neutral ({row['rsi']:.1f})")

    # Bollinger Bands
    if row["close"] < row["bb_lower"]:
        score += 1
        reasons.append("Price below lower Bollinger Band (potential bounce)")
    elif row["close"] > row["bb_upper"]:
        score -= 1
        reasons.append("Price above upper Bollinger Band (potential reversal)")

    # Stochastic
    if row["stoch_k"] < 20 and row["stoch_k"] > row["stoch_d"]:
        score += 1
        reasons.append("Stochastic oversold with bullish cross")
    elif row["stoch_k"] > 80 and row["stoch_k"] < row["stoch_d"]:
        score -= 1
        reasons.append("Stochastic overbought with bearish cross")

    # CCI
    if row["cci"] < -100:
        score += 1
        reasons.append(f"CCI oversold ({row['cci']:.1f})")
    elif row["cci"] > 100:
        score -= 1
        reasons.append(f"CCI overbought ({row['cci']:.1f})")

    # Momentum
    if row["momentum"] > 0:
        score += 1
        reasons.append("Positive price momentum")
    else:
        score -= 1
        reasons.append("Negative price momentum")

    # Determine signal
    max_score = 12
    confidence = min(100, int(abs(score) / max_score * 100))
    if score >= 4:
        signal = "BUY"
    elif score <= -4:
        signal = "SELL"
    else:
        signal = "HOLD"

    return {
        "signal": signal,
        "score": score,
        "confidence": confidence,
        "reasons": reasons,
        "indicators": {
            "rsi": round(row["rsi"], 2),
            "macd": round(row["macd"], 6),
            "macd_signal": round(row["macd_signal"], 6),
            "ema_9": round(row["ema_9"], 6),
            "ema_21": round(row["ema_21"], 6),
            "ema_50": round(row["ema_50"], 6),
            "bb_upper": round(row["bb_upper"], 6),
            "bb_mid": round(row["bb_mid"], 6),
            "bb_lower": round(row["bb_lower"], 6),
            "stoch_k": round(row["stoch_k"], 2),
            "stoch_d": round(row["stoch_d"], 2),
            "atr": round(row["atr"], 6),
            "cci": round(row["cci"], 2),
            "williams_r": round(row["williams_r"], 2),
        }
    }
