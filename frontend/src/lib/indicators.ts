export interface OHLC {
  time: number
  open: number
  high: number
  low: number
  close: number
}

export interface OHLCWithIndicators extends OHLC {
  ema_9?: number
  ema_21?: number
  ema_50?: number
  bb_upper?: number
  bb_mid?: number
  bb_lower?: number
  rsi?: number
  macd?: number
  macd_signal?: number
  macd_hist?: number
}

function ema(data: number[], period: number): number[] {
  const k = 2 / (period + 1)
  const result: number[] = []
  let prev = data[0]
  for (let i = 0; i < data.length; i++) {
    const val = i === 0 ? data[0] : data[i] * k + prev * (1 - k)
    result.push(val)
    prev = val
  }
  return result
}

function sma(data: number[], period: number): (number | undefined)[] {
  return data.map((_, i) => {
    if (i < period - 1) return undefined
    const slice = data.slice(i - period + 1, i + 1)
    return slice.reduce((a, b) => a + b, 0) / period
  })
}

function stddev(data: number[], period: number): (number | undefined)[] {
  const means = sma(data, period)
  return data.map((_, i) => {
    if (i < period - 1) return undefined
    const mean = means[i]!
    const slice = data.slice(i - period + 1, i + 1)
    const variance = slice.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / period
    return Math.sqrt(variance)
  })
}

export function addIndicators(candles: OHLC[]): OHLCWithIndicators[] {
  const closes = candles.map(c => c.close)
  const highs  = candles.map(c => c.high)
  const lows   = candles.map(c => c.low)

  const ema9  = ema(closes, 9)
  const ema21 = ema(closes, 21)
  const ema50 = ema(closes, 50)

  // Bollinger Bands (20)
  const bbMid = sma(closes, 20)
  const bbStd = stddev(closes, 20)

  // RSI (14)
  const rsiArr: (number | undefined)[] = closes.map((_, i) => {
    if (i < 14) return undefined
    const slice = closes.slice(i - 14, i + 1)
    let gains = 0, losses = 0
    for (let j = 1; j < slice.length; j++) {
      const diff = slice[j] - slice[j - 1]
      if (diff > 0) gains += diff
      else losses -= diff
    }
    const avgGain = gains / 14
    const avgLoss = losses / 14
    if (avgLoss === 0) return 100
    const rs = avgGain / avgLoss
    return 100 - 100 / (1 + rs)
  })

  // MACD (12, 26, 9)
  const ema12 = ema(closes, 12)
  const ema26 = ema(closes, 26)
  const macdLine = ema12.map((v, i) => v - ema26[i])
  const macdSignal = ema(macdLine, 9)
  const macdHist = macdLine.map((v, i) => v - macdSignal[i])

  return candles.map((c, i) => ({
    ...c,
    ema_9:        ema9[i],
    ema_21:       ema21[i],
    ema_50:       i >= 49 ? ema50[i] : undefined,
    bb_mid:       bbMid[i],
    bb_upper:     bbMid[i] !== undefined && bbStd[i] !== undefined ? bbMid[i]! + 2 * bbStd[i]! : undefined,
    bb_lower:     bbMid[i] !== undefined && bbStd[i] !== undefined ? bbMid[i]! - 2 * bbStd[i]! : undefined,
    rsi:          rsiArr[i],
    macd:         macdLine[i],
    macd_signal:  macdSignal[i],
    macd_hist:    macdHist[i],
  }))
}

export function generateSignal(candles: OHLCWithIndicators[]) {
  if (candles.length < 2) return { signal: 'HOLD', confidence: 0, score: 0, reasons: [], indicators: null }

  const row  = candles[candles.length - 1]
  const prev = candles[candles.length - 2]
  let score = 0
  const reasons: string[] = []

  // EMA crossover
  if (row.ema_9 && row.ema_21) {
    if (row.ema_9 > row.ema_21 && prev.ema_9! <= prev.ema_21!) { score += 2; reasons.push('EMA 9 crossed above EMA 21 (bullish)') }
    else if (row.ema_9 < row.ema_21 && prev.ema_9! >= prev.ema_21!) { score -= 2; reasons.push('EMA 9 crossed below EMA 21 (bearish)') }
    else if (row.ema_9 > row.ema_21) { score += 1; reasons.push('EMA 9 above EMA 21 (uptrend)') }
    else { score -= 1; reasons.push('EMA 9 below EMA 21 (downtrend)') }
  }

  // EMA 50
  if (row.ema_50) {
    if (row.close > row.ema_50) { score += 1; reasons.push('Price above EMA 50 (bullish bias)') }
    else { score -= 1; reasons.push('Price below EMA 50 (bearish bias)') }
  }

  // MACD
  if (row.macd !== undefined && row.macd_signal !== undefined) {
    if (row.macd > row.macd_signal && prev.macd! <= prev.macd_signal!) { score += 2; reasons.push('MACD bullish crossover') }
    else if (row.macd < row.macd_signal && prev.macd! >= prev.macd_signal!) { score -= 2; reasons.push('MACD bearish crossover') }
    else if (row.macd_hist! > 0) { score += 1; reasons.push('MACD histogram positive') }
    else { score -= 1; reasons.push('MACD histogram negative') }
  }

  // RSI
  if (row.rsi !== undefined) {
    if (row.rsi < 30) { score += 2; reasons.push(`RSI oversold (${row.rsi.toFixed(1)})`) }
    else if (row.rsi > 70) { score -= 2; reasons.push(`RSI overbought (${row.rsi.toFixed(1)})`) }
    else reasons.push(`RSI neutral (${row.rsi.toFixed(1)})`)
  }

  // Bollinger Bands
  if (row.bb_lower && row.bb_upper) {
    if (row.close < row.bb_lower) { score += 1; reasons.push('Price below lower Bollinger Band (potential bounce)') }
    else if (row.close > row.bb_upper) { score -= 1; reasons.push('Price above upper Bollinger Band (potential reversal)') }
  }

  const maxScore = 8
  const confidence = Math.min(100, Math.round(Math.abs(score) / maxScore * 100))
  const signal = score >= 3 ? 'BUY' : score <= -3 ? 'SELL' : 'HOLD'

  return {
    signal,
    score,
    confidence,
    reasons,
    indicators: {
      rsi:          row.rsi         !== undefined ? +row.rsi.toFixed(2)         : null,
      macd:         row.macd        !== undefined ? +row.macd.toFixed(6)        : null,
      macd_signal:  row.macd_signal !== undefined ? +row.macd_signal.toFixed(6) : null,
      ema_9:        row.ema_9       !== undefined ? +row.ema_9.toFixed(6)       : null,
      ema_21:       row.ema_21      !== undefined ? +row.ema_21.toFixed(6)      : null,
      ema_50:       row.ema_50      !== undefined ? +row.ema_50.toFixed(6)      : null,
      bb_upper:     row.bb_upper    !== undefined ? +row.bb_upper.toFixed(6)    : null,
      bb_mid:       row.bb_mid      !== undefined ? +row.bb_mid.toFixed(6)      : null,
      bb_lower:     row.bb_lower    !== undefined ? +row.bb_lower.toFixed(6)    : null,
      stoch_k: null, stoch_d: null, atr: null, cci: null, williams_r: null,
    }
  }
}

export function buildForecast(candles: OHLC[]) {
  const closes = candles.map(c => c.close)
  const n = closes.length
  const lastPrice = closes[n - 1]

  // Linear regression
  const x = Array.from({ length: n }, (_, i) => i)
  const xMean = x.reduce((a, b) => a + b, 0) / n
  const yMean = closes.reduce((a, b) => a + b, 0) / n
  const num = x.reduce((sum, xi, i) => sum + (xi - xMean) * (closes[i] - yMean), 0)
  const den = x.reduce((sum, xi) => sum + Math.pow(xi - xMean, 2), 0)
  const slope = den !== 0 ? num / den : 0

  const horizons: Record<string, { steps: number }> = {
    '1h':  { steps: 1  }, '2h':  { steps: 2  }, '3h':  { steps: 3  },
    '4h':  { steps: 4  }, '6h':  { steps: 6  }, '8h':  { steps: 8  },
    '12h': { steps: 12 }, '24h': { steps: 24 },
    '2d':  { steps: 2  }, '3d':  { steps: 3  }, '5d':  { steps: 5  },
    '7d':  { steps: 7  }, '14d': { steps: 14 }, '30d': { steps: 30 },
  }

  const forecasts: Record<string, any> = {}
  for (const [label, cfg] of Object.entries(horizons)) {
    const predicted = lastPrice + slope * cfg.steps
    const change = predicted - lastPrice
    const changePct = (change / lastPrice) * 100
    const direction = change > 0 ? 'UP' : 'DOWN'
    const confidence = Math.max(10, Math.min(85, 50 - Math.abs(changePct) * 2))
    forecasts[label] = {
      predicted_price: +predicted.toFixed(6),
      change: +change.toFixed(6),
      change_pct: +changePct.toFixed(4),
      direction,
      confidence: +confidence.toFixed(1),
      advice: getAdvice(direction, confidence, label),
    }
  }
  return { last_price: lastPrice, forecasts }
}

function getAdvice(direction: string, confidence: number, horizon: string): string {
  if (confidence < 30) return `Market direction unclear for ${horizon}. Wait for stronger signals.`
  if (direction === 'UP') {
    return confidence > 60
      ? `Strong bullish signal for ${horizon}. Consider a BUY with stop-loss below support.`
      : `Moderate upward movement expected in ${horizon}. Cautious BUY may be appropriate.`
  }
  return confidence > 60
    ? `Strong bearish signal for ${horizon}. Consider a SELL with stop-loss above resistance.`
    : `Moderate downward movement expected in ${horizon}. Cautious SELL may be appropriate.`
}
