'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import Navbar from '@/components/Navbar'
import TradingAdvice from '@/components/TradingAdvice'
import ForecastTimeline from '@/components/ForecastTimeline'
import IndicatorPanel from '@/components/IndicatorPanel'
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
const TABS = ['Advice', 'Chart', 'Forecast', 'Analysis']

export default function TradePage() {
  const params = useParams()
  const symbol = decodeURIComponent(params.symbol as string)

  const [interval, setInterval] = useState('daily')
  const [tab, setTab] = useState('Advice')
  const [candles, setCandles] = useState<any[]>([])
  const [quote, setQuote] = useState<any>(null)
  const [forecast, setForecast] = useState<any>(null)
  const [analysis, setAnalysis] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [inWatchlist, setInWatchlist] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const saved = localStorage.getItem('watchlist')
    const list: string[] = saved ? JSON.parse(saved) : []
    setInWatchlist(list.includes(symbol))
  }, [symbol])

  const loadQuote    = async () => { try { const r = await forexApi.getQuote(symbol);    setQuote(r.data)    } catch {} }
  const loadAnalysis = async () => { try { const r = await forexApi.getAnalysis(symbol); setAnalysis(r.data) } catch {} }
  const loadForecast = async () => { try { const r = await forexApi.getForecast(symbol); setForecast(r.data) } catch {} }
  const loadChart    = async () => { try { const r = await forexApi.getChart(symbol, interval); setCandles(r.data.candles) } catch {} }

  useEffect(() => {
    setLoading(true)
    // Load advice data immediately
    Promise.all([loadQuote(), loadAnalysis(), loadForecast()]).finally(() => setLoading(false))
  }, [symbol])

  useEffect(() => {
    if (tab === 'Chart') loadChart()
  }, [tab, interval])

  const toggleWatchlist = () => {
    if (typeof window === 'undefined') return
    const saved = localStorage.getItem('watchlist')
    const list: string[] = saved ? JSON.parse(saved) : []
    if (inWatchlist) {
      localStorage.setItem('watchlist', JSON.stringify(list.filter(s => s !== symbol)))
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
      <div className="max-w-4xl mx-auto px-4 pt-20 pb-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-white font-mono">{symbol}</h1>
            {quote && (
              <p className="text-slate-400 text-sm font-mono">
                {quote.price?.toFixed(5)}
                <span className={`ml-2 ${quote.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {quote.change >= 0 ? '+' : ''}{quote.change_pct?.toFixed(2)}%
                </span>
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={toggleWatchlist}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition text-sm ${inWatchlist ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400' : 'bg-bg-card border-bg-border text-slate-400'}`}>
              <Star className={`w-4 h-4 ${inWatchlist ? 'fill-current' : ''}`} />
              {inWatchlist ? 'Saved' : 'Save'}
            </button>
            <button onClick={() => { setQuote(null); setAnalysis(null); setForecast(null); setLoading(true); Promise.all([loadQuote(), loadAnalysis(), loadForecast()]).finally(() => setLoading(false)) }}
              className="flex items-center gap-2 px-3 py-1.5 bg-bg-card border border-bg-border rounded-lg text-slate-400 hover:text-white transition text-sm">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-bg-card border border-bg-border rounded-xl p-1 mb-5 w-fit">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === t ? 'bg-accent-blue text-white' : 'text-slate-400 hover:text-white'}`}>
              {t === 'Advice' ? '💡 Advice' : t}
            </button>
          ))}
        </div>

        {/* ADVICE TAB — shown by default */}
        {tab === 'Advice' && (
          <div>
            {loading ? (
              <div className="bg-bg-card border border-bg-border rounded-2xl p-10 text-center">
                <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin text-accent-blue" />
                <p className="text-white font-medium">Analysing {symbol}…</p>
                <p className="text-slate-400 text-sm mt-1">Getting live data and generating your trading advice</p>
              </div>
            ) : quote && analysis && forecast ? (
              <TradingAdvice
                symbol={symbol}
                price={quote.price}
                signal={quote.signal?.signal || 'HOLD'}
                confidence={quote.signal?.confidence || 0}
                forecasts={forecast.forecasts || {}}
                support={analysis.support}
                resistance={analysis.resistance}
              />
            ) : (
              <div className="bg-bg-card border border-bg-border rounded-2xl p-8 text-center text-slate-400">
                Failed to load data. Please tap Refresh.
              </div>
            )}
          </div>
        )}

        {/* CHART TAB */}
        {tab === 'Chart' && (
          <div className="space-y-4">
            <div className="flex gap-1">
              {INTERVALS.map(iv => (
                <button key={iv.value} onClick={() => setInterval(iv.value)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition ${interval === iv.value ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30' : 'bg-bg-card border border-bg-border text-slate-400 hover:text-white'}`}>
                  {iv.label}
                </button>
              ))}
            </div>
            <div className="bg-bg-card border border-bg-border rounded-xl overflow-hidden">
              {candles.length > 0
                ? <TradingChart candles={candles} height={420} />
                : <div className="h-80 flex items-center justify-center text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Loading chart…
                  </div>
              }
            </div>
          </div>
        )}

        {/* FORECAST TAB */}
        {tab === 'Forecast' && (
          <div className="space-y-4">
            {!forecast ? (
              <div className="bg-bg-card border border-bg-border rounded-xl p-8 text-center text-slate-500">
                <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin" /> Loading forecasts…
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {['1h','4h','24h','7d'].map(h => {
                    const f = forecast.forecasts?.[h]
                    if (!f) return null
                    return (
                      <div key={h} className={`bg-bg-card border rounded-xl p-4 ${f.direction === 'UP' ? 'border-green-500/30' : 'border-red-500/30'}`}>
                        <p className="text-xs text-slate-500 mb-1">{h}</p>
                        <p className="text-base font-mono text-white font-bold">{f.predicted_price?.toFixed(5)}</p>
                        <p className={`text-xs font-mono mt-1 font-semibold ${f.direction === 'UP' ? 'text-green-400' : 'text-red-400'}`}>
                          {f.direction === 'UP' ? '▲ UP' : '▼ DOWN'} {Math.abs(f.change_pct).toFixed(2)}%
                        </p>
                      </div>
                    )
                  })}
                </div>
                <div className="bg-bg-card border border-bg-border rounded-xl p-5">
                  <h3 className="text-white font-semibold mb-4">Full Forecast Timeline</h3>
                  <ForecastTimeline forecasts={forecast.forecasts} lastPrice={forecast.last_price} />
                </div>
              </>
            )}
          </div>
        )}

        {/* ANALYSIS TAB */}
        {tab === 'Analysis' && (
          <div className="space-y-4">
            {!analysis ? (
              <div className="bg-bg-card border border-bg-border rounded-xl p-8 text-center text-slate-500">
                <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin" /> Running analysis…
              </div>
            ) : (
              <>
                <div className="bg-bg-card border border-bg-border rounded-xl p-5 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-accent-blue mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-white font-medium mb-1">Market Summary</p>
                    <p className="text-slate-400 leading-relaxed">{analysis.summary}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-bg-card border border-bg-border rounded-xl p-4 text-center">
                    <p className="text-xs text-slate-500 mb-1">Price</p>
                    <p className="text-white font-mono font-bold">{analysis.last_price?.toFixed(5)}</p>
                  </div>
                  <div className="bg-bg-card border border-green-500/20 rounded-xl p-4 text-center">
                    <p className="text-xs text-green-500 mb-1">Support (Buy zone)</p>
                    <p className="text-green-400 font-mono font-bold">{analysis.support?.toFixed(5)}</p>
                  </div>
                  <div className="bg-bg-card border border-red-500/20 rounded-xl p-4 text-center">
                    <p className="text-xs text-red-500 mb-1">Resistance (Sell zone)</p>
                    <p className="text-red-400 font-mono font-bold">{analysis.resistance?.toFixed(5)}</p>
                  </div>
                </div>
                {analysis.short_term_signal?.indicators && (
                  <IndicatorPanel
                    indicators={analysis.short_term_signal.indicators}
                    reasons={analysis.short_term_signal.reasons || []}
                  />
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
