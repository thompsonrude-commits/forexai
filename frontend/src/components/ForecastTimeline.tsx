'use client'

interface ForecastEntry {
  predicted_price: number
  change: number
  change_pct: number
  direction: 'UP' | 'DOWN' | 'NEUTRAL'
  confidence: number
  advice: string
}

interface Props {
  forecasts: Record<string, ForecastEntry>
  lastPrice: number
}

const HORIZONS = ['1h','2h','3h','4h','6h','8h','12h','24h','2d','3d','5d','7d','14d','30d']

export default function ForecastTimeline({ forecasts, lastPrice }: Props) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-1 text-xs text-slate-500 px-2 pb-1 border-b border-bg-border">
        <span>Horizon</span>
        <span className="col-span-2">Price Target</span>
        <span>Change</span>
        <span>Direction</span>
        <span>Confidence</span>
        <span className="col-span-1">Advice</span>
      </div>

      {HORIZONS.map((h) => {
        const f = forecasts[h]
        if (!f) return null
        const isUp = f.direction === 'UP'
        const isDown = f.direction === 'DOWN'
        return (
          <div key={h} className="grid grid-cols-7 gap-1 items-center px-2 py-2 rounded-lg bg-bg-card/60 hover:bg-bg-card transition text-sm">
            <span className="font-mono text-accent-blue font-medium">{h}</span>
            <span className="col-span-2 font-mono text-white font-medium">
              {f.predicted_price.toFixed(5)}
            </span>
            <span className={`font-mono text-xs ${isUp ? 'text-green-400' : isDown ? 'text-red-400' : 'text-slate-400'}`}>
              {isUp ? '+' : ''}{f.change_pct.toFixed(3)}%
            </span>
            <span>
              {isUp && <span className="text-green-400 font-bold">▲ UP</span>}
              {isDown && <span className="text-red-400 font-bold">▼ DOWN</span>}
              {!isUp && !isDown && <span className="text-slate-400">◆ FLAT</span>}
            </span>
            <span>
              <div className="flex items-center gap-1">
                <div className="h-1.5 flex-1 bg-bg-border rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${isUp ? 'bg-green-500' : isDown ? 'bg-red-500' : 'bg-slate-500'}`}
                    style={{ width: `${f.confidence}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400 w-8">{f.confidence}%</span>
              </div>
            </span>
            <span className="text-xs text-slate-400 leading-tight col-span-1">{f.advice.slice(0, 80)}…</span>
          </div>
        )
      })}
    </div>
  )
}
