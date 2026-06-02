import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from typing import List, Dict

# We use a lightweight approach: sklearn-based prediction when TF not available,
# falling back to linear regression extrapolation for quick forecasts.
# Full LSTM is used when tensorflow is importable.

def _build_sequences(data: np.ndarray, lookback: int):
    X, y = [], []
    for i in range(lookback, len(data)):
        X.append(data[i - lookback:i])
        y.append(data[i])
    return np.array(X), np.array(y)

def forecast_lstm(df: pd.DataFrame, steps: int, lookback: int = 60) -> List[float]:
    """Train a simple LSTM and forecast `steps` future prices."""
    try:
        import tensorflow as tf
        from tensorflow.keras.models import Sequential
        from tensorflow.keras.layers import LSTM, Dense, Dropout
    except ImportError:
        return forecast_linear(df, steps)

    prices = df["close"].values.reshape(-1, 1)
    if len(prices) < lookback + 10:
        return forecast_linear(df, steps)

    scaler = MinMaxScaler()
    scaled = scaler.fit_transform(prices)

    X, y = _build_sequences(scaled, lookback)
    X = X.reshape(X.shape[0], X.shape[1], 1)

    model = Sequential([
        LSTM(50, return_sequences=True, input_shape=(lookback, 1)),
        Dropout(0.2),
        LSTM(50),
        Dropout(0.2),
        Dense(1),
    ])
    model.compile(optimizer="adam", loss="mse")
    model.fit(X, y, epochs=10, batch_size=32, verbose=0)

    # Iterative forecasting
    last_seq = scaled[-lookback:].reshape(1, lookback, 1)
    predictions = []
    for _ in range(steps):
        pred = model.predict(last_seq, verbose=0)[0][0]
        predictions.append(pred)
        last_seq = np.append(last_seq[:, 1:, :], [[[pred]]], axis=1)

    return scaler.inverse_transform(np.array(predictions).reshape(-1, 1)).flatten().tolist()

def forecast_linear(df: pd.DataFrame, steps: int) -> List[float]:
    """Simple linear regression extrapolation as fallback."""
    prices = df["close"].values
    n = len(prices)
    x = np.arange(n)
    coeffs = np.polyfit(x, prices, 1)
    future_x = np.arange(n, n + steps)
    return np.polyval(coeffs, future_x).tolist()

def build_forecast_timeline(df: pd.DataFrame, base_interval: str) -> Dict:
    """
    Build forecasts for all timeframes based on the base interval.
    Returns a dict with horizons as keys and predicted prices as values.
    """
    last_price = float(df["close"].iloc[-1])
    last_time  = df.index[-1]

    horizons = {
        "1h":   {"steps": 1,   "freq": "H"},
        "2h":   {"steps": 2,   "freq": "H"},
        "3h":   {"steps": 3,   "freq": "H"},
        "4h":   {"steps": 4,   "freq": "H"},
        "6h":   {"steps": 6,   "freq": "H"},
        "8h":   {"steps": 8,   "freq": "H"},
        "12h":  {"steps": 12,  "freq": "H"},
        "24h":  {"steps": 24,  "freq": "H"},
        "2d":   {"steps": 2,   "freq": "D"},
        "3d":   {"steps": 3,   "freq": "D"},
        "5d":   {"steps": 5,   "freq": "D"},
        "7d":   {"steps": 7,   "freq": "D"},
        "14d":  {"steps": 14,  "freq": "D"},
        "30d":  {"steps": 30,  "freq": "D"},
    }

    # Use hourly df for intraday, daily df for longer
    results = {}
    for label, cfg in horizons.items():
        steps = cfg["steps"]
        try:
            preds = forecast_linear(df, steps)
            predicted_price = preds[-1]
            change = predicted_price - last_price
            change_pct = (change / last_price) * 100
            direction = "UP" if change > 0 else "DOWN"
            confidence = max(10, min(90, 50 - abs(change_pct) * 2))  # simple heuristic
            results[label] = {
                "predicted_price": round(predicted_price, 6),
                "change": round(change, 6),
                "change_pct": round(change_pct, 4),
                "direction": direction,
                "confidence": round(confidence, 1),
                "advice": _generate_advice(direction, confidence, label),
            }
        except Exception:
            results[label] = {
                "predicted_price": last_price,
                "change": 0,
                "change_pct": 0,
                "direction": "NEUTRAL",
                "confidence": 0,
                "advice": "Insufficient data for this timeframe.",
            }

    return {
        "last_price": last_price,
        "forecasts": results,
    }

def _generate_advice(direction: str, confidence: float, horizon: str) -> str:
    if confidence < 30:
        return f"Market direction is unclear for the {horizon} horizon. Consider waiting for stronger signals before entering a position."
    if direction == "UP":
        if confidence > 70:
            return f"Strong bullish signal for {horizon}. Consider a BUY position with a tight stop-loss below recent support."
        return f"Moderate upward movement expected in {horizon}. A cautious BUY may be appropriate. Monitor closely."
    else:
        if confidence > 70:
            return f"Strong bearish signal for {horizon}. Consider a SELL/SHORT position with stop-loss above recent resistance."
        return f"Moderate downward movement expected in {horizon}. A cautious SELL may be appropriate. Monitor closely."
