'use client'
import { Clock, Target, Shield, TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react'

interface Forecast {
  predicted_price: number
  change_pct: number
  direction: string
  confidence: number
}

interface Props {
  symbol: string
  price: number
  signal: string
  confidence: number
  forecasts: Record<string, Forecast>
  support: number
  resistance: number
}

function getBestHorizon(forecasts: Record<string, Forecast>, direction: string) {
  // Find the horizon with the highest confidence matching the signal direction
  const candidates = Object.entries(forecasts)
    .filter(([, f]) => f.direction === direction && f.confidence > 30)
    .sort(([, a], [, b]) => b.confidence - a.confidence)
  return candidates[0] || null
}

function getHoldTime(horizon: string): string {
  const map: Record<string, string> = {
    '1h': '1 hour', '2h': '2 hours', '3h': '3 hours', '4h': '4 hours',
    '6h': '6 hours', '8h': '8 hours', '12h': '12 hours', '24h': '24 hours',
    '2d': '2 days', '3d': '3 days', '5d': '5 days', '7d': '1 week',
    '14d': '2 weeks', '30d': '1 month',
  }
  return map[horizon] || horizon
}

export default function TradingAdvice({ symbol, price, signal, confidence, forecasts, support, resistance }: Props) {
  const isBuy  = signal === 'BUY'
  const isSell = signal === 'SELL'
  const isHold = !isBuy && !isSell

  const direction    = isBuy ? 'UP' : isSell ? 'DOWN' : 'NEUTRAL'
  const bestHorizon  = getBestHorizon(forecasts, direction)
  const holdTime     = bestHorizon ? getHoldTime(bestHorizon[0]) : null
  const targetPrice  = isBuy ? resistance : isSell ? support : null
  const stopLoss     = isBuy ? +(price - (resistance - price) * 0.5).toFixed(5)
                             : isSell ? +(price + (price - support) * 0.5).toFixed(5)
                             : null
  const expectedGain = targetPrice ? Math.abs(((targetPrice - price) / price) * 100).toFixed(2) : null
  const riskAmount   = stopLoss ? Math.abs(((stopLoss - price) / price) * 100).toFixed(2) : null

  if (isHold) {
    return (
      <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-yellow-400" />
          </div>
          <div>
            <p className="text-white font-bold text-xl">Do Not Trade {symbol} Yet</p>
            <p className="text-yellow-400 text-sm">Wait for a clearer signal</p>
          </div>
        </div>
        <div className="bg-yellow-500/10 rounded-xl p-4">
          <p className="text-white text-sm leading-relaxed">
            The market on <strong>{symbol}</strong> is moving sideways with no clear direction right now.
            Trading now would be risky. Check back in a few hours or look at a different currency pair.
            The best trades happen when there's a strong clear trend — not when the market is undecided.
          </p>
        </div>
        <div className="mt-4 p-3 bg-bg-card rounded-xl border border-bg-border">
          <p className="text-slate-400 text-xs">💡 <strong className="text-white">Tip for new traders:</strong> Only trade when the signal is BUY or SELL with confidence above 50%. Patience is your most important tool.</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`rounded-2xl border p-6 ${isBuy ? 'border-green-500/40 bg-green-500/5' : 'border-red-500/40 bg-red-500/5'}`}>

      {/* Main signal */}
      <div className="flex items-center gap-4 mb-6">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isBuy ? 'bg-green-500' : 'bg-red-500'}`}>
          {isBuy
            ? <TrendingUp className="w-8 h-8 text-white" />
            : <TrendingDown className="w-8 h-8 text-white" />}
        </div>
        <div>
          <p className="text-slate-400 text-sm">My recommendation for {symbol}</p>
          <p className={`text-4xl font-black ${isBuy ? 'text-green-400' : 'text-red-400'}`}>
            {isBuy ? '▲ BUY NOW' : '▼ SELL NOW'}
          </p>
          <p className="text-slate-400 text-sm mt-1">{confidence}% confidence · Current price: <span className="text-white font-mono">{price.toFixed(5)}</span></p>
        </div>
      </div>

      {/* Step-by-step plan */}
      <div className="space-y-3 mb-5">
        <p className="text-white font-semibold text-sm uppercase tracking-wide">Your Trading Plan — Follow These Steps:</p>

        {/* Step 1 */}
        <div className="flex gap-3 bg-bg-card rounded-xl p-4 border border-bg-border">
          <div className="w-7 h-7 rounded-full bg-accent-blue flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">1</div>
          <div>
            <p className="text-white font-semibold text-sm">Open a {isBuy ? 'BUY' : 'SELL'} trade on {symbol}</p>
            <p className="text-slate-400 text-sm mt-0.5">
              {isBuy
                ? `Go to your broker and open a BUY (Long) position on ${symbol} at the current price of ${price.toFixed(5)}.`
                : `Go to your broker and open a SELL (Short) position on ${symbol} at the current price of ${price.toFixed(5)}.`}
            </p>
          </div>
        </div>

        {/* Step 2 — Stop Loss */}
        {stopLoss && (
          <div className="flex gap-3 bg-bg-card rounded-xl p-4 border border-red-500/20">
            <div className="w-7 h-7 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">2</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-4 h-4 text-red-400" />
                <p className="text-white font-semibold text-sm">Set your Stop-Loss at <span className="font-mono text-red-400">{stopLoss.toFixed(5)}</span></p>
              </div>
              <p className="text-slate-400 text-sm">
                This is your safety net. If the market moves against you, your trade closes automatically at this price — protecting you from bigger losses. <strong className="text-white">This step is essential.</strong>
              </p>
              {riskAmount && <p className="text-red-400 text-xs mt-1">Maximum risk: {riskAmount}% of your trade value</p>}
            </div>
          </div>
        )}

        {/* Step 3 — Take Profit */}
        {targetPrice && (
          <div className="flex gap-3 bg-bg-card rounded-xl p-4 border border-green-500/20">
            <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">3</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Target className="w-4 h-4 text-green-400" />
                <p className="text-white font-semibold text-sm">Set your Take-Profit at <span className="font-mono text-green-400">{targetPrice.toFixed(5)}</span></p>
              </div>
              <p className="text-slate-400 text-sm">
                This is your profit target. When the price reaches this level, your trade closes automatically and you collect your profit.
              </p>
              {expectedGain && <p className="text-green-400 text-xs mt-1">Expected gain: ~{expectedGain}% if target is reached</p>}
            </div>
          </div>
        )}

        {/* Step 4 — How long to hold */}
        {holdTime && bestHorizon && (
          <div className="flex gap-3 bg-bg-card rounded-xl p-4 border border-accent-blue/20">
            <div className="w-7 h-7 rounded-full bg-accent-blue flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">4</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4 text-accent-blue" />
                <p className="text-white font-semibold text-sm">Hold for approximately <span className="text-accent-blue">{holdTime}</span></p>
              </div>
              <p className="text-slate-400 text-sm">
                Based on the forecast, the best price movement is expected within <strong className="text-white">{holdTime}</strong>.
                The price is predicted to move <strong className={`${isBuy ? 'text-green-400' : 'text-red-400'}`}>{isBuy ? 'up' : 'down'} by {Math.abs(bestHorizon[1].change_pct).toFixed(2)}%</strong> in this timeframe.
              </p>
              <p className="text-yellow-400 text-xs mt-2">⏰ If the price hasn't moved in your favour after {holdTime}, consider closing the trade manually.</p>
            </div>
          </div>
        )}

        {/* Step 5 — Monitor */}
        <div className="flex gap-3 bg-bg-card rounded-xl p-4 border border-bg-border">
          <div className="w-7 h-7 rounded-full bg-slate-600 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">5</div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-slate-400" />
              <p className="text-white font-semibold text-sm">Monitor and close when done</p>
            </div>
            <p className="text-slate-400 text-sm">
              Check back after {holdTime || 'a few hours'}. If your Take-Profit has been hit — great, you made a profit! If your Stop-Loss was hit — that's normal, no single trade wins every time. Come back and check for the next signal.
            </p>
          </div>
        </div>
      </div>

      {/* Summary box */}
      <div className={`rounded-xl p-4 ${isBuy ? 'bg-green-500/10 border border-green-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
        <p className="text-white font-semibold text-sm mb-2">Quick Summary</p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div><span className="text-slate-400">Action: </span><span className={`font-bold ${isBuy ? 'text-green-400' : 'text-red-400'}`}>{isBuy ? 'BUY' : 'SELL'} {symbol}</span></div>
          <div><span className="text-slate-400">Entry: </span><span className="text-white font-mono">{price.toFixed(5)}</span></div>
          {stopLoss && <div><span className="text-slate-400">Stop-Loss: </span><span className="text-red-400 font-mono">{stopLoss.toFixed(5)}</span></div>}
          {targetPrice && <div><span className="text-slate-400">Take-Profit: </span><span className="text-green-400 font-mono">{targetPrice.toFixed(5)}</span></div>}
          {holdTime && <div className="col-span-2"><span className="text-slate-400">Hold for: </span><span className="text-accent-blue font-semibold">{holdTime}</span></div>}
        </div>
      </div>

      <p className="text-xs text-slate-600 mt-3">⚠️ This is AI-generated analysis and not guaranteed financial advice. Never trade money you cannot afford to lose. Start with small amounts while learning.</p>
    </div>
  )
}
