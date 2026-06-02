'use client'

interface Indicators {
  rsi: number
  macd: number
  macd_signal: number
  ema_9: number
  ema_21: number
  ema_50: number
  bb_upper: number
  bb_mid: number
  bb_lower: number
  stoch_k: number
  stoch_d: number
  atr: number
  cci: number
  williams_r: number
}

interface Props {
  indicators: Indicators
  reasons: string[]
}

function GaugeBar({ value, min, max, label, goodAbove }: { value: number; min: number; max: number; label: string; goodAbove?: number }) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))
  const isGood = goodAbove !== undefined ? value > goodAbove : pct > 50
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-slate-400">
        <span>{label}</span>
        <span className={`font-mono ${isGood ? 'text-green-400' : 'text-red-400'}`}>{value.toFixed(2)}</span>
      </div>
      <div className="h-1.5 bg-bg-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${isGood ? 'bg-green-500' : 'bg-red-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default function IndicatorPanel({ indicators, reasons }: Props) {
  const rsiColor = indicators.rsi < 30 ? 'text-green-400' : indicators.rsi > 70 ? 'text-red-400' : 'text-yellow-400'
  const macdBull = indicators.macd > indicators.macd_signal

  return (
    <div className="space-y-6">
      {/* Key numbers */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-bg-card rounded-lg p-3 border border-bg-border">
          <p className="text-xs text-slate-500 mb-1">RSI (14)</p>
          <p className={`text-2xl font-mono font-bold ${rsiColor}`}>{indicators.rsi.toFixed(1)}</p>
          <p className="text-xs text-slate-500 mt-1">
            {indicators.rsi < 30 ? 'Oversold — potential buy' : indicators.rsi > 70 ? 'Overbought — potential sell' : 'Neutral zone'}
          </p>
        </div>
        <div className="bg-bg-card rounded-lg p-3 border border-bg-border">
          <p className="text-xs text-slate-500 mb-1">MACD</p>
          <p className={`text-2xl font-mono font-bold ${macdBull ? 'text-green-400' : 'text-red-400'}`}>
            {indicators.macd.toFixed(5)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Signal: {indicators.macd_signal.toFixed(5)}</p>
        </div>
        <div className="bg-bg-card rounded-lg p-3 border border-bg-border">
          <p className="text-xs text-slate-500 mb-1">Stochastic %K</p>
          <p className={`text-2xl font-mono font-bold ${indicators.stoch_k < 20 ? 'text-green-400' : indicators.stoch_k > 80 ? 'text-red-400' : 'text-yellow-400'}`}>
            {indicators.stoch_k.toFixed(1)}
          </p>
          <p className="text-xs text-slate-500 mt-1">%D: {indicators.stoch_d.toFixed(1)}</p>
        </div>
        <div className="bg-bg-card rounded-lg p-3 border border-bg-border">
          <p className="text-xs text-slate-500 mb-1">CCI (20)</p>
          <p className={`text-2xl font-mono font-bold ${indicators.cci < -100 ? 'text-green-400' : indicators.cci > 100 ? 'text-red-400' : 'text-yellow-400'}`}>
            {indicators.cci.toFixed(0)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {indicators.cci < -100 ? 'Oversold' : indicators.cci > 100 ? 'Overbought' : 'Neutral'}
          </p>
        </div>
      </div>

      {/* Gauges */}
      <div className="space-y-3 bg-bg-card rounded-lg p-4 border border-bg-border">
        <h4 className="text-sm font-medium text-slate-300">Indicator Gauges</h4>
        <GaugeBar value={indicators.rsi} min={0} max={100} label="RSI" goodAbove={50} />
        <GaugeBar value={indicators.stoch_k} min={0} max={100} label="Stochastic %K" goodAbove={50} />
        <GaugeBar value={indicators.williams_r} min={-100} max={0} label="Williams %R" goodAbove={-50} />
        <GaugeBar value={indicators.cci} min={-200} max={200} label="CCI" goodAbove={0} />
      </div>

      {/* Reasons list */}
      <div className="bg-bg-card rounded-lg p-4 border border-bg-border space-y-2">
        <h4 className="text-sm font-medium text-slate-300">Signal Reasons</h4>
        {reasons.map((r, i) => {
          const isBull = r.toLowerCase().includes('bull') || r.toLowerCase().includes('above') || r.toLowerCase().includes('oversold') || r.toLowerCase().includes('positive')
          return (
            <div key={i} className="flex items-start gap-2 text-sm text-slate-400">
              <span className={`mt-0.5 text-xs ${isBull ? 'text-green-400' : 'text-red-400'}`}>
                {isBull ? '▲' : '▼'}
              </span>
              {r}
            </div>
          )
        })}
      </div>
    </div>
  )
}
