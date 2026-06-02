'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import Navbar from '@/components/Navbar'
import ForecastTimeline from '@/components/ForecastTimeline'
import IndicatorPanel from '@/components/IndicatorPanel'
import SignalCard from '@/components/SignalCard'
import SignalBadge from '@/components/SignalBadge'
import { forexApi } from '@/lib/api'
import { Star, RefreshCw, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const TradingChart = dynamic(() => import('@/components/TradingChart'), { ssr: false })

const INTERVALS = [
  { label: 'Hourly', value: 'hourly' },
  { label: 'Daily',  value: 'daily'  },
  { label: 'Weekly', value: 'weekly' },
]
const TABS = ['Chart', 'Forecast', 'Analysis']

export default function TradePage() {
  const params = useParams()
  const symbol = decodeURIComponent(params.symbol as string)

  const [interval, setInterval] = useState('daily')
  const [tab, setTab] = useState('Chart')
  const [candles, setCandles] = useState<any[]>([])
  const [quote, setQuote] = useState<any>(null)
  const [forecast, setForecast] = useState<any>(null)
  const [analysis, setAnalysis] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [inWatchlist, setInWatchlist] = useState(false)

  // Check watchlist from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return
    const saved = localStorage.getItem('watchlist')
    const list: string[] = saved ? JSON.parse(saved) : []
    setInWatchlist(list.includes(symbol))
  }, [symbol])

  const loadChart = async () => {
    try {
      const res = await forexApi.getChart(symbol, interval)
      setCandles(res.data.candles)
    } catch (e: any) {
      toast.error('Chart error: ' + (e?.response?.data?.detail || e.message))
    }
  }

  const loadQuote = async () => {
    try {
      const res = await forexApi.getQuote(symbol)
      setQuote(res.data)
    } catch {}
  }

  const loadForecast = async () => {
    try {
      const res = await forexApi.getForecast(symbol)
      setForecast(res.data)
    } catch (e: any) {
      toast.error('Forecast error: ' + (e?.response?.data?.detail || e.message))
    }
  }

  const loadAnalysis = async () => {
    try {
      const res = await forexApi.getAnalysis(symbol)
      setAnalysis(res.data)
    } catch (e: any) {
      toast.error('Analysis error: ' + (e?.response?.data?.detail || e.message))
    }
  }

  useEffect(() => {
    setLoading(true)
    Promise.all([loadChart(), loadQuote(), loadAnalysis()]).finally(() => setLoading(false))
  }, [symbol, interval])

  useEffect(() => {
    if (tab === 'Forecast' && !forecast) loadForecast()
  }, [tab])

  const toggleWatchlist = () => {
    const saved = localStorage.getItem('watchlist')
    const list: string[] = saved ? JSON.parse(saved) : []
    if (inWatchlist) {
      const updated = list.filter(s => s !== symbol)
      localStorage.setItem('watchlist', JSON.stringify(updated))
      setInWatchlist(false)
      toast.success('Removed from watchlist')
    } else {
      list.push(symbol)
      localStorage.setItem('watchlist', JSON.stringify(list))
      setInWatchlist(true)
      toast.success('Added to watchlist')
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-20 pb-10">

        {/* Signal Card — shown prominently at top */}
        {quote?.signal && (
          <div className="mb-6">
            <SignalCard
              signal={quote.signal.signal}
              confidence={quote.signal.confidence}
              reasons={quote.signal.reasons || []}
              symbol={symbol}
              price={quote.price}
              support={analysis?.support}
              resistance={analysis?.resistance}
            />
          </div>
        )}

        {/* Price row */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold text-white font-mono">{symbol}</h1>
            </div>
            {quote && (
              <div className="flex items-center gap-4">
                <span className="text-2xl font-mono text-white">{quote.price?.toFixed(5)}</span>
                <span className={`text-sm font-mono ${quote.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {quote.change >= 0 ? '+' : ''}{quote.change?.toFixed(5)} ({quote.change_pct >= 0 ? '+' : ''}{quote.change_pct?.toFixed(3)}%)
                </span>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={toggleWatchlist}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition text-sm ${inWatchlist ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400' : 'bg-bg-card border-bg-border text-slate-400 hover:border-yellow-500/30'}`}>
              <Star className={`w-4 h-4 ${inWatchlist ? 'fill-current' : ''}`} />
              {inWatchlist ? 'Watching' : 'Watch'}
            </button>
            <button onClick={() => { setForecast(null); setAnalysis(null); loadChart(); loadQuote(); loadAnalysis(); }}
              className="flex items-center gap-2 px-4 py-2 bg-bg-card border border-bg-border rounded-lg text-slate-400 hover:text-white transition text-sm">
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-bg-card border border-bg-border rounded-xl p-1 mb-6 w-fit">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition ${tab === t ? 'bg-accent-blue text-white' : 'text-slate-400 hover:text-white'}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Chart Tab */}
        {tab === 'Chart' && (
          <div className="space-y-4">
            <div className="flex gap-1 mb-2">
              {INTERVALS.map(iv => (
                <button key={iv.value} onClick={() => setInterval(iv.value)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition ${interval === iv.value ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30' : 'bg-bg-card border border-bg-border text-slate-400 hover:text-white'}`}>
                  {iv.label}
                </button>
              ))}
            </div>
            <div className="bg-bg-card border border-bg-border rounded-xl overflow-hidden">
              {loading ? (
                <div className="h-96 flex items-center justify-center text-slate-500">Loading chart…</div>
              ) : candles.length > 0 ? (
                <TradingChart candles={candles} height={450} />
              ) : (
                <div className="h-96 flex items-center justify-center text-slate-500">No data available</div>
              )}
            </div>
            {quote?.signal && (
              <div className="bg-bg-card border border-bg-border rounded-xl p-5">
                <h3 className="text-white font-semibold mb-3">Signal Reasons</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {quote.signal.reasons?.map((r: string, i: number) => (
                    <div key={i} className="text-sm text-slate-400 flex items-start gap-2">
                      <span className="text-accent-blue mt-0.5">•</span> {r}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Forecast Tab */}
        {tab === 'Forecast' && (
          <div className="space-y-4">
            {!forecast ? (
              <div className="bg-bg-card border border-bg-border rounded-xl p-8 text-center text-slate-500">
                <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin" />
                Loading forecasts…
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  {['1h','4h','24h','7d'].map(h => {
                    const f = forecast.forecasts?.[h]
                    if (!f) return null
                    return (
                      <div key={h} className="bg-bg-card border border-bg-border rounded-xl p-4">
                        <p className="text-xs text-slate-500 mb-1">{h} Forecast</p>
                        <p className="text-lg font-mono text-white font-bold">{f.predicted_price?.toFixed(5)}</p>
                        <p className={`text-xs font-mono mt-1 ${f.direction === 'UP' ? 'text-green-400' : 'text-red-400'}`}>
                          {f.direction === 'UP' ? '▲' : '▼'} {f.change_pct?.toFixed(3)}%
                        </p>
                      </div>
                    )
                  })}
                </div>
                <div className="bg-bg-card border border-bg-border rounded-xl p-5">
                  <h3 className="text-white font-semibold mb-4">Full Forecast Timeline</h3>
                  <ForecastTimeline forecasts={forecast.forecasts} lastPrice={forecast.last_price} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-bg-card border border-bg-border rounded-xl p-4">
                    <p className="text-slate-500 text-xs mb-1">Short-term Signal</p>
                    <SignalBadge signal={forecast.signal_short_term?.signal} confidence={forecast.signal_short_term?.confidence} size="md" />
                  </div>
                  <div className="bg-bg-card border border-bg-border rounded-xl p-4">
                    <p className="text-slate-500 text-xs mb-1">Long-term Signal</p>
                    <SignalBadge signal={forecast.signal_long_term?.signal} confidence={forecast.signal_long_term?.confidence} size="md" />
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Analysis Tab */}
        {tab === 'Analysis' && (
          <div className="space-y-4">
            {!analysis ? (
              <div className="bg-bg-card border border-bg-border rounded-xl p-8 text-center text-slate-500">
                <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin" />
                Running analysis…
              </div>
            ) : (
              <>
                <div className="bg-bg-card border border-bg-border rounded-xl p-5 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-accent-blue mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-white font-medium mb-1">AI Trading Summary</p>
                    <p className="text-slate-400 leading-relaxed">{analysis.summary}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-bg-card border border-bg-border rounded-xl p-4 text-center">
                    <p className="text-xs text-slate-500 mb-1">Current Price</p>
                    <p className="text-white font-mono font-bold text-lg">{analysis.last_price?.toFixed(5)}</p>
                  </div>
                  <div className="bg-bg-card border border-green-500/20 rounded-xl p-4 text-center">
                    <p className="text-xs text-slate-500 mb-1">Support</p>
                    <p className="text-green-400 font-mono font-bold text-lg">{analysis.support?.toFixed(5)}</p>
                  </div>
                  <div className="bg-bg-card border border-red-500/20 rounded-xl p-4 text-center">
                    <p className="text-xs text-slate-500 mb-1">Resistance</p>
                    <p className="text-red-400 font-mono font-bold text-lg">{analysis.resistance?.toFixed(5)}</p>
                  </div>
                </div>
                <IndicatorPanel
                  indicators={analysis.short_term_signal?.indicators}
                  reasons={analysis.short_term_signal?.reasons || []}
                />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
