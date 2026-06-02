'use client'
import { TrendingUp, TrendingDown, Minus, AlertCircle } from 'lucide-react'

interface Props {
  signal: 'BUY' | 'SELL' | 'HOLD' | string
  confidence: number
  reasons: string[]
  symbol: string
  price: number
  support?: number
  resistance?: number
}

export default function SignalCard({ signal, confidence, reasons, symbol, price, support, resistance }: Props) {
  const isBuy  = signal === 'BUY'
  const isSell = signal === 'SELL'
  const isHold = signal === 'HOLD' || (!isBuy && !isSell)

  const bgColor    = isBuy ? 'bg-green-500/10 border-green-500/40' : isSell ? 'bg-red-500/10 border-red-500/40' : 'bg-yellow-500/10 border-yellow-500/40'
  const textColor  = isBuy ? 'text-green-400' : isSell ? 'text-red-400' : 'text-yellow-400'
  const Icon       = isBuy ? TrendingUp : isSell ? TrendingDown : Minus

  const advice = isBuy
    ? `Consider opening a LONG (BUY) position on ${symbol}. Place your stop-loss below the support level${support ? ` (${support.toFixed(5)})` : ''}. Take profit near resistance${resistance ? ` (${resistance.toFixed(5)})` : ''}.`
    : isSell
    ? `Consider opening a SHORT (SELL) position on ${symbol}. Place your stop-loss above the resistance level${resistance ? ` (${resistance.toFixed(5)})` : ''}. Take profit near support${support ? ` (${support.toFixed(5)})` : ''}.`
    : `Market is consolidating on ${symbol}. No clear direction — wait for a stronger signal before entering a trade.`

  return (
    <div className={`rounded-2xl border p-6 ${bgColor}`}>
      {/* Big Signal */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isBuy ? 'bg-green-500/20' : isSell ? 'bg-red-500/20' : 'bg-yellow-500/20'}`}>
            <Icon className={`w-8 h-8 ${textColor}`} />
          </div>
          <div>
            <p className="text-slate-400 text-sm mb-1">Trading Signal</p>
            <p className={`text-5xl font-black ${textColor}`}>{signal}</p>
          </div>
        </div>
        {/* Confidence ring */}
        <div className="text-center">
          <div className={`text-4xl font-bold ${textColor}`}>{confidence}%</div>
          <div className="text-slate-500 text-xs mt-1">confidence</div>
          <div className="w-24 h-2 bg-bg-border rounded-full mt-2 overflow-hidden">
            <div className={`h-full rounded-full ${isBuy ? 'bg-green-500' : isSell ? 'bg-red-500' : 'bg-yellow-500'}`}
              style={{ width: `${confidence}%` }} />
          </div>
        </div>
      </div>

      {/* Plain-language advice */}
      <div className={`rounded-xl p-4 mb-4 ${isBuy ? 'bg-green-500/10' : isSell ? 'bg-red-500/10' : 'bg-yellow-500/10'}`}>
        <div className="flex items-start gap-2">
          <AlertCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${textColor}`} />
          <p className="text-white text-sm leading-relaxed font-medium">{advice}</p>
        </div>
      </div>

      {/* Support / Resistance */}
      {(support || resistance) && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          {support && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-center">
              <p className="text-xs text-slate-500 mb-1">Support Level</p>
              <p className="text-green-400 font-mono font-bold">{support.toFixed(5)}</p>
              <p className="text-xs text-slate-500 mt-1">Stop-loss if selling</p>
            </div>
          )}
          {resistance && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
              <p className="text-xs text-slate-500 mb-1">Resistance Level</p>
              <p className="text-red-400 font-mono font-bold">{resistance.toFixed(5)}</p>
              <p className="text-xs text-slate-500 mt-1">Stop-loss if buying</p>
            </div>
          )}
        </div>
      )}

      {/* Reasons */}
      {reasons.length > 0 && (
        <div>
          <p className="text-slate-400 text-xs font-medium mb-2">Why this signal:</p>
          <div className="space-y-1">
            {reasons.slice(0, 6).map((r, i) => {
              const bull = r.toLowerCase().includes('bull') || r.toLowerCase().includes('above') || r.toLowerCase().includes('oversold') || r.toLowerCase().includes('positive') || r.toLowerCase().includes('uptrend')
              return (
                <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
                  <span className={`font-bold mt-0.5 ${bull ? 'text-green-400' : 'text-red-400'}`}>{bull ? '▲' : '▼'}</span>
                  {r}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <p className="text-xs text-slate-600 mt-4">⚠️ This is algorithmic analysis only — not financial advice. Always use your own judgment and risk management.</p>
    </div>
  )
}
